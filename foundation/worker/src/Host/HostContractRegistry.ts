export interface HostContractWatchSink<T> {
  close(): void;
  initial(value: T): void;
  update(value: T): void;
}

export interface HostContractSubscription<T> {
  readonly current: T | undefined;
  close(): void;
}

export type HostCallHandler = (input: unknown, signal: AbortSignal) => unknown;

export type HostWatchHandler<T = unknown> = (
  input: unknown,
  sink: HostContractWatchSink<T>,
  signal: AbortSignal,
) => (() => void) | undefined;

/** Portable host/worker service contract descriptor. */
export interface HostContract {
  readonly id: string;
  readonly major: number;
}

/** Defines a package-qualified host/worker contract. */
export function defineContract(id: string, major: number): HostContract {
  if (!id || !Number.isInteger(major) || major <= 0) {
    throw new RangeError("A host contract requires a nonempty ID and positive integer major");
  }

  return Object.freeze({ id, major });
}

interface HostContractFactory {
  readonly contract: HostContract;
  readonly factory: (contract: HostContract) => unknown;
}

/** Registers host providers independently for each scene host. */
export class HostContractRegistry {
  readonly #calls = new Map<string, HostCallHandler>();
  readonly #factories = new Map<string, HostContractFactory>();
  readonly #watches = new Map<string, HostWatchHandler>();

  clear(): void {
    this.#factories.clear();
    this.#calls.clear();
    this.#watches.clear();
  }

  isProvided(contract: HostContract): boolean {
    return this.#factories.has(`${contract.id}@${contract.major.toString()}`);
  }

  open(contract: HostContract): unknown {
    return this.#factories.get(`${contract.id}@${contract.major.toString()}`)?.factory(contract);
  }

  provide(contract: HostContract, factory: (contract: HostContract) => unknown): void {
    const key = `${contract.id}@${contract.major.toString()}`,
      existing = this.#factories.get(key);

    if (existing && existing.factory !== factory) {
      throw new Error(`A different host provider is already registered for ${key}`);
    }

    this.#factories.set(key, { contract, factory });
  }

  provideCall(contract: HostContract, operation: string, handler: HostCallHandler): void {
    this.#calls.set(this.#operationKey(contract, operation), handler);
  }

  // eslint-disable-next-line @typescript-eslint/member-ordering
  call(
    contract: HostContract,
    operation: string,
    input: unknown,
    signal = new AbortController().signal,
  ): Promise<unknown> {
    const handler = this.#calls.get(this.#operationKey(contract, operation));

    if (!handler) {
      throw new Error(`Host operation ${contract.id}@${contract.major.toString()}/${operation} is unavailable`);
    }

    if (signal.aborted) {
      throw new DOMException("Host call was cancelled", "AbortError");
    }

    return Promise.resolve().then(() => handler(input, signal));
  }

  provideWatch<T>(contract: HostContract, stream: string, handler: HostWatchHandler<T>): void {
    this.#watches.set(this.#operationKey(contract, stream), handler);
  }

  watch<T>(
    contract: HostContract,
    stream: string,
    input: unknown,
    signal = new AbortController().signal,
    onInitial?: (value: T) => void,
    onUpdate?: (value: T) => void,
  ): HostContractSubscription<T> {
    const handler = this.#watches.get(this.#operationKey(contract, stream));

    if (!handler) {
      throw new Error(`Host stream ${contract.id}@${contract.major.toString()}/${stream} is unavailable`);
    }

    let current: T | undefined,
      closed = false;
    const controller = new AbortController(),
      sink: HostContractWatchSink<T> = {
        close(): void {
          closed = true;
          controller.abort();
        },
        initial(value: T): void {
          if (!closed) {
            current = value;
            onInitial?.(value);
          }
        },
        update(value: T): void {
          if (!closed) {
            current = value;
            onUpdate?.(value);
          }
        },
      };

    if (signal.aborted) {
      throw new DOMException("Host watch was cancelled", "AbortError");
    }

    const dispose = (handler as HostWatchHandler<T>)(input, sink, controller.signal);

    signal.addEventListener(
      "abort",
      () => {
        if (closed) {
          return;
        }

        closed = true;
        controller.abort();
        dispose?.();
      },
      { once: true },
    );

    return {
      get current(): T | undefined {
        return current;
      },
      close(): void {
        if (closed) {
          return;
        }

        closed = true;
        controller.abort();
        dispose?.();
      },
    };
  }

  #operationKey(contract: HostContract, operation: string): string {
    return `${contract.id}@${contract.major.toString()}/${operation}`;
  }
}

/** Shared host registry; profiles may also use an isolated registry instance. */
export const hostContractRegistry = new HostContractRegistry();
