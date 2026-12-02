import { HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';

export interface RequestParameters {
  controller?: string;
  action?: string;
  baseUrl?: string;
  fullEndPoint?: string;
  headers?: HttpHeaders | Record<string, string | string[]>;
  params?: HttpParams | Record<string, string | number | boolean>;
  context?: HttpContext;
}
