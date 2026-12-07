import type { PreferencesStorage } from "../preferences-store";

export class MemoryPreferencesStorage implements PreferencesStorage {
  value: string | null;

  constructor(value: string | null = null) {
    this.value = value;
  }

  read(): string | null {
    return this.value;
  }

  write(value: string): void {
    this.value = value;
  }
}
