declare module 'alertifyjs' {
  interface AlertifyJs {
    notify(message: string | HTMLElement, type?: string, wait?: number): void;
    dismissAll(): void;
    set(scope: 'notifier', key: 'position', value: string): void;
  }

  const alertify: AlertifyJs;
  export default alertify;
}
