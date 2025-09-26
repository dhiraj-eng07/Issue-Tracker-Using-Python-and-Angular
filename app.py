from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import json
import os
from models import Issue, CreateIssueRequest, UpdateIssueRequest

app = Flask(__name__)
CORS(app)

DATA_FILE = 'data.json'

def load_issues():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return []

def save_issues(issues):
    with open(DATA_FILE, 'w') as f:
        json.dump(issues, f, indent=2)

def generate_id(issues):
    return max([issue['id'] for issue in issues], default=0) + 1

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok"})

@app.route('/issues', methods=['GET'])
def get_issues():
    issues = load_issues()
    
    # Search by title
    search = request.args.get('search')
    if search:
        issues = [issue for issue in issues if search.lower() in issue['title'].lower()]
    
    # Filter by status, priority, assignee
    status_filter = request.args.get('status')
    priority_filter = request.args.get('priority')
    assignee_filter = request.args.get('assignee')
    
    if status_filter and status_filter != 'all':
        issues = [issue for issue in issues if issue['status'] == status_filter]
    if priority_filter and priority_filter != 'all':
        issues = [issue for issue in issues if issue['priority'] == priority_filter]
    if assignee_filter and assignee_filter != 'all':
        issues = [issue for issue in issues if issue['assignee'] == assignee_filter]
    
    # Sorting
    sort_by = request.args.get('sortBy', 'updatedAt')
    sort_order = request.args.get('sortOrder', 'desc')
    
    if sort_by in ['id', 'title', 'status', 'priority', 'assignee', 'createdAt', 'updatedAt']:
        issues.sort(key=lambda x: x[sort_by], reverse=(sort_order == 'desc'))
    
    # Pagination
    page = int(request.args.get('page', 1))
    page_size = int(request.args.get('pageSize', 10))
    start_index = (page - 1) * page_size
    end_index = start_index + page_size
    
    paginated_issues = issues[start_index:end_index]
    
    return jsonify({
        'issues': paginated_issues,
        'total': len(issues),
        'page': page,
        'pageSize': page_size,
        'totalPages': (len(issues) + page_size - 1) // page_size
    })

@app.route('/issues/<int:issue_id>', methods=['GET'])
def get_issue(issue_id):
    issues = load_issues()
    issue = next((issue for issue in issues if issue['id'] == issue_id), None)
    
    if issue is None:
        return jsonify({'error': 'Issue not found'}), 404
    
    return jsonify(issue)

@app.route('/issues', methods=['POST'])
def create_issue():
    try:
        data = CreateIssueRequest(**request.json)
    except Exception as e:
        return jsonify({'error': str(e)}), 400
    
    issues = load_issues()
    new_id = generate_id(issues)
    current_time = datetime.now().isoformat()
    
    new_issue = {
        'id': new_id,
        'title': data.title,
        'description': data.description,
        'status': data.status,
        'priority': data.priority,
        'assignee': data.assignee,
        'createdAt': current_time,
        'updatedAt': current_time
    }
    
    issues.append(new_issue)
    save_issues(issues)
    
    return jsonify(new_issue), 201

@app.route('/issues/<int:issue_id>', methods=['PUT'])
def update_issue(issue_id):
    try:
        data = UpdateIssueRequest(**request.json)
    except Exception as e:
        return jsonify({'error': str(e)}), 400
    
    issues = load_issues()
    issue_index = next((i for i, issue in enumerate(issues) if issue['id'] == issue_id), None)
    
    if issue_index is None:
        return jsonify({'error': 'Issue not found'}), 404
    
    updated_issue = issues[issue_index].copy()
    
    # Update only provided fields
    for field in ['title', 'description', 'status', 'priority', 'assignee']:
        if getattr(data, field) is not None:
            updated_issue[field] = getattr(data, field)
    
    updated_issue['updatedAt'] = datetime.now().isoformat()
    updated_issue['id'] = issue_id  # Ensure ID doesn't change
    
    issues[issue_index] = updated_issue
    save_issues(issues)
    
    return jsonify(updated_issue)

if __name__ == '__main__':
    # Initialize with sample data if empty
    issues = load_issues()
    if not issues:
        sample_issues = [
            {
                'id': 1,
                'title': 'Fix login page styling',
                'description': 'The login page buttons are not aligned properly',
                'status': 'open',
                'priority': 'high',
                'assignee': 'Alice Johnson',
                'createdAt': '2024-01-15T10:30:00',
                'updatedAt': '2024-01-15T10:30:00'
            },
            {
                'id': 2,
                'title': 'Add user registration feature',
                'description': 'Implement user registration with email verification',
                'status': 'in_progress',
                'priority': 'medium',
                'assignee': 'Bob Smith',
                'createdAt': '2024-01-14T09:15:00',
                'updatedAt': '2024-01-16T14:20:00'
            },
            {
                'id': 3,
                'title': 'Database optimization',
                'description': 'Optimize slow database queries',
                'status': 'closed',
                'priority': 'low',
                'assignee': 'Carol Davis',
                'createdAt': '2024-01-10T08:00:00',
                'updatedAt': '2024-01-12T16:45:00'
            }
        ]
        save_issues(sample_issues)
    
    app.run(debug=True, port=5000)