declare module '@react-native-async-storage/async-storage' {
  export interface AsyncStorageStatic {
    getItem(key: string, callback?: (error?: Error, result?: string) => void): Promise<string | null>;
    setItem(key: string, value: string, callback?: (error?: Error) => void): Promise<void>;
    removeItem(key: string, callback?: (error?: Error) => void): Promise<void>;
    multiGet(
      keys: string[],
      callback?: (errors?: Error[], result?: Array<[string, string]>) => void
    ): Promise<Array<[string, string]>>;
    multiSet(
      keyValuePairs: Array<[string, string]>,
      callback?: (errors?: Error[]) => void
    ): Promise<void>;
    multiRemove(keys: string[], callback?: (errors?: Error[]) => void): Promise<void>;
    clear(callback?: (error?: Error) => void): Promise<void>;
    getAllKeys(callback?: (error?: Error, keys?: string[]) => void): Promise<string[]>;
  }

  const AsyncStorage: AsyncStorageStatic;
  export default AsyncStorage;
}
