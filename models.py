from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

class Issue(BaseModel):
    id: int
    title: str
    description: str
    status: str  # 'open', 'in_progress', 'closed'
    priority: str  # 'low', 'medium', 'high'
    assignee: str
    createdAt: str
    updatedAt: str

class CreateIssueRequest(BaseModel):
    title: str
    description: str
    status: str = 'open'
    priority: str = 'medium'
    assignee: str = 'Unassigned'

class UpdateIssueRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee: Optional[str] = None