export interface Issue {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIssueRequest {
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee: string;
}

export interface IssuesResponse {
  issues: Issue[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FilterOptions {
  status: string;
  priority: string;
  assignee: string;
  search: string;
  sortBy: string;
  sortOrder: string;
  page: number;
  pageSize: number;
}