import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue, IssuesResponse, CreateIssueRequest, FilterOptions } from '../models/issue.model';

@Injectable({
  providedIn: 'root'
})
export class IssueService {
  private apiUrl = 'http://localhost:5000'; // Change this to your backend URL for production

  constructor(private http: HttpClient) { }

  getHealth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }

  getIssues(options: FilterOptions): Observable<IssuesResponse> {
    let params = new HttpParams();
    
    if (options.search) params = params.set('search', options.search);
    if (options.status && options.status !== 'all') params = params.set('status', options.status);
    if (options.priority && options.priority !== 'all') params = params.set('priority', options.priority);
    if (options.assignee && options.assignee !== 'all') params = params.set('assignee', options.assignee);
    if (options.sortBy) params = params.set('sortBy', options.sortBy);
    if (options.sortOrder) params = params.set('sortOrder', options.sortOrder);
    params = params.set('page', options.page.toString());
    params = params.set('pageSize', options.pageSize.toString());

    return this.http.get<IssuesResponse>(`${this.apiUrl}/issues`, { params });
  }

  getIssue(id: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.apiUrl}/issues/${id}`);
  }

  createIssue(issue: CreateIssueRequest): Observable<Issue> {
    return this.http.post<Issue>(`${this.apiUrl}/issues`, issue);
  }

  updateIssue(id: number, issue: Partial<Issue>): Observable<Issue> {
    return this.http.put<Issue>(`${this.apiUrl}/issues/${id}`, issue);
  }
}