import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, timeout } from 'rxjs/operators';

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
  errors?: string[];
}

@Injectable({
  providedIn: 'root'
})
export abstract class BaseHttpService {
  protected readonly timeout = 30000; // 30 seconds
  protected readonly retryCount = 2;

  constructor(protected http: HttpClient) {}

  protected get<T>(url: string, options?: {
    headers?: HttpHeaders;
    params?: HttpParams;
  }): Observable<T> {
    return this.http.get<T>(url, {
      headers: this.getHeaders(options?.headers),
      params: options?.params
    }).pipe(
      timeout(this.timeout),
      retry(this.retryCount),
      catchError(this.handleError)
    );
  }

  protected post<T>(url: string, body: any, options?: {
    headers?: HttpHeaders;
    params?: HttpParams;
  }): Observable<T> {
    return this.http.post<T>(url, body, {
      headers: this.getHeaders(options?.headers),
      params: options?.params
    }).pipe(
      timeout(this.timeout),
      catchError(this.handleError)
    );
  }

  protected put<T>(url: string, body: any, options?: {
    headers?: HttpHeaders;
    params?: HttpParams;
  }): Observable<T> {
    return this.http.put<T>(url, body, {
      headers: this.getHeaders(options?.headers),
      params: options?.params
    }).pipe(
      timeout(this.timeout),
      catchError(this.handleError)
    );
  }

  protected delete<T>(url: string, options?: {
    headers?: HttpHeaders;
    params?: HttpParams;
  }): Observable<T> {
    return this.http.delete<T>(url, {
      headers: this.getHeaders(options?.headers),
      params: options?.params
    }).pipe(
      timeout(this.timeout),
      catchError(this.handleError)
    );
  }

  protected patch<T>(url: string, body: any, options?: {
    headers?: HttpHeaders;
    params?: HttpParams;
  }): Observable<T> {
    return this.http.patch<T>(url, body, {
      headers: this.getHeaders(options?.headers),
      params: options?.params
    }).pipe(
      timeout(this.timeout),
      catchError(this.handleError)
    );
  }

  private getHeaders(customHeaders?: HttpHeaders): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (customHeaders) {
      customHeaders.keys().forEach(key => {
        headers = headers.set(key, customHeaders.get(key) || '');
      });
    }

    return headers;
  }

  private readonly handleError = (error: HttpErrorResponse): Observable<never> => {
    let errorMessage = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request: ' + (error.error?.message || 'Invalid request');
          break;
        case 401:
          errorMessage = 'Unauthorized: Please login again';
          break;
        case 403:
          errorMessage = 'Forbidden: You do not have permission';
          break;
        case 404:
          errorMessage = 'Not Found: Resource not found';
          break;
        case 500:
          errorMessage = 'Internal Server Error: Please try again later';
          break;
        default:
          errorMessage = `Server Error: ${error.status} - ${error.error?.message || error.message}`;
      }
    }

    console.error('HTTP Error:', error);
    return throwError(() => ({ message: errorMessage, status: error.status, error }));
  };
}