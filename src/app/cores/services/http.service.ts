// src/app/cores/services/http.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export abstract class BaseHttpService {
  protected readonly timeout = 30000; // 30 seconds

  constructor(
    protected http: HttpClient,
  ) {}

  protected get<T>(url: string, options?: {
    headers?: HttpHeaders;
    params?: HttpParams;
  }): Observable<T> {
    return this.http.get<T>(url, {
      headers: this.getHeaders(options?.headers),
      params: options?.params
    }).pipe(
      timeout(this.timeout),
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

    const token = localStorage.getItem('accessToken');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    if (customHeaders) {
      customHeaders.keys().forEach(key => {
        const value = customHeaders.get(key);
        if (value) {
          headers = headers.set(key, value);
        }
      });
    }

    return headers;
  }

  private readonly handleError = (error: HttpErrorResponse): Observable<never> => {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = error.error?.message || `Error Code: ${error.status}\nMessage: ${error.message}`;
    }

    console.error('HTTP Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  };
}