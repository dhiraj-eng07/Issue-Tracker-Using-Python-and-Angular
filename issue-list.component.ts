import { Component, OnInit } from '@angular/core';
import { Issue, FilterOptions } from '../../models/issue.model';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-issue-list',
  templateUrl: './issue-list.component.html',
  styleUrls: ['./issue-list.component.css']
})
export class IssueListComponent implements OnInit {
  issues: Issue[] = [];
  selectedIssue: Issue | null = null;
  showIssueForm = false;
  editingIssue: Issue | null = null;
  
  filterOptions: FilterOptions = {
    search: '',
    status: 'all',
    priority: 'all',
    assignee: 'all',
    sortBy: 'updatedAt',
    sortOrder: 'desc',
    page: 1,
    pageSize: 10
  };

  totalItems = 0;
  totalPages = 0;
  currentPage = 1;

  statusOptions = ['all', 'open', 'in_progress', 'closed'];
  priorityOptions = ['all', 'low', 'medium', 'high'];
  assigneeOptions: string[] = ['all'];
  sortOptions = [
    { value: 'updatedAt', label: 'Last Updated' },
    { value: 'createdAt', label: 'Date Created' },
    { value: 'title', label: 'Title' },
    { value: 'priority', label: 'Priority' },
    { value: 'status', label: 'Status' }
  ];

  constructor(private issueService: IssueService) {}

  ngOnInit() {
    this.loadIssues();
    this.loadAssignees();
  }

  loadIssues() {
    this.issueService.getIssues(this.filterOptions).subscribe({
      next: (response) => {
        this.issues = response.issues;
        this.totalItems = response.total;
        this.totalPages = response.totalPages;
        this.currentPage = response.page;
      },
      error: (error) => console.error('Error loading issues:', error)
    });
  }

  loadAssignees() {
    this.assigneeOptions = ['all', 'Alice Johnson', 'Bob Smith', 'Carol Davis', 'Unassigned'];
  }

  onSearch() {
    this.filterOptions.page = 1;
    this.loadIssues();
  }

  onFilterChange() {
    this.filterOptions.page = 1;
    this.loadIssues();
  }

  onSortChange() {
    this.loadIssues();
  }

  onPageChange(page: number) {
    this.filterOptions.page = page;
    this.loadIssues();
  }

  onPageSizeChange() {
    this.filterOptions.page = 1;
    this.loadIssues();
  }

  selectIssue(issue: Issue) {
    this.selectedIssue = issue;
  }

  closeDetail() {
    this.selectedIssue = null;
  }

  createIssue() {
    this.editingIssue = null;
    this.showIssueForm = true;
  }

  editIssue(issue: Issue, event: Event) {
    event.stopPropagation();
    this.editingIssue = { ...issue };
    this.showIssueForm = true;
  }

  onFormSubmit(issue: Issue) {
    if (this.editingIssue) {
      this.issueService.updateIssue(issue.id, issue).subscribe({
        next: () => {
          this.showIssueForm = false;
          this.editingIssue = null;
          this.loadIssues();
        },
        error: (error) => console.error('Error updating issue:', error)
      });
    } else {
      const newIssue = {
        title: issue.title,
        description: issue.description,
        status: issue.status,
        priority: issue.priority,
        assignee: issue.assignee
      };
      
      this.issueService.createIssue(newIssue).subscribe({
        next: () => {
          this.showIssueForm = false;
          this.loadIssues();
        },
        error: (error) => console.error('Error creating issue:', error)
      });
    }
  }

  onFormCancel() {
    this.showIssueForm = false;
    this.editingIssue = null;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'open': return 'status-open';
      case 'in_progress': return 'status-in-progress';
      case 'closed': return 'status-closed';
      default: return '';
    }
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return '';
    }
  }
}