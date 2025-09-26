import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Issue } from '../../models/issue.model';

@Component({
  selector: 'app-issue-form',
  templateUrl: './issue-form.component.html',
  styleUrls: ['./issue-form.component.css']
})
export class IssueFormComponent implements OnInit {
  @Input() issue: Issue | null = null;
  @Output() submit = new EventEmitter<Issue>();
  @Output() cancel = new EventEmitter<void>();

  formData: Partial<Issue> = {};

  ngOnInit() {
    if (this.issue) {
      this.formData = { ...this.issue };
    } else {
      this.formData = {
        title: '',
        description: '',
        status: 'open',
        priority: 'medium',
        assignee: 'Unassigned'
      };
    }
  }

  onSubmit() {
    if (this.isValid()) {
      this.submit.emit(this.formData as Issue);
    }
  }

  onCancel() {
    this.cancel.emit();
  }

  isValid(): boolean {
    return !!(this.formData.title && this.formData.description);
  }
}