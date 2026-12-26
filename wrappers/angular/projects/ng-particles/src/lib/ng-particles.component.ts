import {
  AfterViewInit,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  ElementRef,
} from "@angular/core";
import type { Container } from "@tsparticles/engine";
import type { WorkerProfile, WorkerSceneHandle } from "@tsparticles/worker/host";
import { IParticlesProps } from "./ng-particles.module";
import { NgParticlesService } from "./ng-particles.service";
import { isPlatformServer } from "@angular/common";

@Component({
  selector: "ngx-particles",
  standalone: false,
  template: `
    <ng-container *ngFor="let sceneId of [id]; trackBy: trackSceneId">
      <canvas *ngIf="worker" #canvasElement [id]="sceneId"></canvas>
      <div *ngIf="!worker" [id]="sceneId"></div>
    </ng-container>
  `,
})
export class NgxParticlesComponent implements AfterViewInit, OnChanges, OnDestroy {
  readonly trackSceneId = (_index: number, sceneId: string): string => sceneId;

  @Input() options?: IParticlesProps;
  @Input() url?: string;
  @Input() id = "tsparticles";
  @Input() theme?: string;
  @Input() worker = false;
  @Input() workerProfile?: WorkerProfile;
  @Output() particlesLoaded: EventEmitter<Container | WorkerSceneHandle | undefined> = new EventEmitter<
    Container | WorkerSceneHandle | undefined
  >();
  @ViewChild("canvasElement") canvasElement?: ElementRef<HTMLCanvasElement>;

  #container?: Container | WorkerSceneHandle;
  #loadId = 0;
  #loadingPromise?: Promise<void>;
  #viewReady = false;
  readonly #particlesService: NgParticlesService;

  constructor(
    @Inject(PLATFORM_ID) protected platformId: string,
    particlesService: NgParticlesService,
  ) {
    this.#particlesService = particlesService;
  }

  public ngAfterViewInit(): void {
    if (isPlatformServer(this.platformId)) {
      return;
    }

    this.#viewReady = true;
    this.#loadingPromise = this.#loadParticles();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (isPlatformServer(this.platformId)) {
      return;
    }

    /* the view can be ready while the first load is still pending, so readiness is tracked separately */
    if (
      this.#viewReady &&
      (changes["id"] || changes["options"] || changes["url"] || changes["worker"] || changes["workerProfile"])
    ) {
      void this.#loadParticles();
    }

    if (changes["theme"] && this.#container && !("isWorkerScene" in this.#container)) {
      (this.#container as unknown as { loadTheme?: (name?: string) => Promise<void> }).loadTheme?.(
        changes["theme"].currentValue,
      );
    }
  }

  public ngOnDestroy(): void {
    this.#loadId++;
    this.#container?.destroy();

    this.#loadingPromise = undefined;
  }

  async #loadParticles(): Promise<void> {
    const loadId = ++this.#loadId;

    try {
      await this.#particlesService.waitForInitialization();
      this.#particlesService.assertInitialized();

      if (loadId !== this.#loadId) {
        return;
      }

      this.#container?.destroy();

      const engine = this.#particlesService.engine;
      const canvas = this.canvasElement?.nativeElement;
      let container: Container | WorkerSceneHandle | undefined;
      if (this.worker && canvas) {
        const { createSceneHost } = await import("@tsparticles/worker/host");

        container = await createSceneHost({
          engine,
          ...(this.workerProfile && { profile: this.workerProfile }),
        }).load({
          id: this.id,
          element: canvas,
          options: { ...this.options, worker: true },
          url: this.url,
        });
      } else {
        container = await engine.load({ id: this.id, options: this.options, url: this.url });
      }

      if (loadId !== this.#loadId) {
        /* a newer load has been requested with the latest inputs, so this container is not the current one */
        container?.destroy();

        return;
      }

      this.#container = container;

      if (container && !("isWorkerScene" in container) && this.theme) {
        (container as unknown as { loadTheme?: (name?: string) => Promise<void> }).loadTheme?.(this.theme);
      }

      this.particlesLoaded.emit(container);
    } catch (error) {
      if (loadId === this.#loadId) {
        this.#particlesService.engine.getLogger().error("ng-particles: error loading particles", error);
      }
    }
  }
}
