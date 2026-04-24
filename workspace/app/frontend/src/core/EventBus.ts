// tslint:disable-next-line:no-any
type EventCallback = (...args: any[]) => void;

class EventBus {
  private listeners: Map<string, Set<EventCallback>> = new Map();

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: EventCallback): void {
    this.listeners.get(event)?.delete(callback);
  }

  // tslint:disable-next-line:no-any
  emit(event: string, ...args: any[]): void {
    this.listeners.get(event)?.forEach(cb => {
      try {
        cb(...args);
      } catch (error) {
        console.error(`Erreur dans le handler de ${event}:`, error);
      }
    });
  }

  once(event: string, callback: EventCallback): void {
    // tslint:disable-next-line:no-any
    const wrapper = (...args: any[]) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  clear(): void {
    this.listeners.clear();
  }
}

// Singleton global
export const eventBus = new EventBus();
