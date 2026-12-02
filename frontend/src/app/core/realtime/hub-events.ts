import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { auditTime, Observable, retry, share } from 'rxjs';

export function hubEvents(path: string, event: string, accessTokenFactory?: () => Promise<string>): Observable<void> {
  return new Observable<void>(subscriber => {
    const connection = new HubConnectionBuilder()
      .withUrl(path, { withCredentials: false, accessTokenFactory })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.None)
      .build();

    connection.on(event, () => subscriber.next());
    connection.onreconnected(() => subscriber.next());
    connection.onclose(error => {
      if (!subscriber.closed) subscriber.error(error ?? new Error('SignalR bağlantısı kapandı.'));
    });

    // Bağlantı kurulurken kaçmış olabilecek değişiklikleri HTTP üzerinden al.
    void connection.start().then(() => subscriber.next()).catch(error => subscriber.error(error));
    return () => { void connection.stop().catch(() => {}); };
  }).pipe(retry({ delay: 5000 }), auditTime(150), share());
}
