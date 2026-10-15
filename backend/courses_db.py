"""
Database and in-memory course repository for KT-Genius.
Provides rich curriculum for ServiceNow, Jira, Salesforce, and dynamically ingested courses.
"""

import json
import os
from typing import List, Dict, Any, Optional

CUSTOM_COURSES_DIR = os.path.join(os.path.dirname(__file__), "custom_courses")
os.makedirs(CUSTOM_COURSES_DIR, exist_ok=True)

# Built-in Flagship Courses (ServiceNow, Jira, Salesforce)
DEFAULT_COURSES: List[Dict[str, Any]] = [
    {
        "id": "servicenow-itsm",
        "title": "ServiceNow ITSM Masterclass: Raising Incidents & Change Requests",
        "tool": "ServiceNow",
        "icon": "layers",
        "badge": "ITSM Certified",
        "category": "Enterprise IT Operations",
        "description": "Master how companies raise tickets: understand when to log an Incident (something is broken) versus a Change Request (planned system update with rollback plan), triage P1 emergencies, and safely resolve tickets.",
        "duration": "25 mins",
        "level": "Beginner to Intermediate",
        "modules": [
            {
                "id": "sn-mod-1",
                "title": "Module 1: What is a Ticket? (Incidents vs. Change Requests)",
                "summary": "Understand why enterprise companies never fix issues via messy emails or phone calls, and how tickets track all work.",
                "slides": [
                    {
                        "slide_id": "sn-1-1",
                        "title": "Tickets Explained: Incidents vs. Change Requests",
                        "subtitle": "The two fundamental ways IT teams track emergencies and planned updates",
                        "content_type": "concept",
                        "bullets": [
                            "What is a Ticket? A centralized digital record with a unique tracking number (e.g., INC0010049 or CHG0030102) that assigns clear ownership to an IT engineering team.",
                            "Incident Ticket: 'Something is broken or on fire!' An unplanned outage (like email crashing or database down). Goal: Restore normal service as quickly as possible.",
                            "Change Request (RFC): 'We are planning to touch or upgrade production!' (e.g., deploying code, updating a database schema, patching a server). Goal: Safely deliver improvements with zero unexpected downtime.",
                            "Service Request: 'An employee asking for standard access or hardware' (e.g., request a replacement mouse or laptop access)."
                        ],
                        "diagram": "incident_flow",
                        "narration": "Welcome to your ServiceNow masterclass! In any modern company, IT issues are never handled through messy emails or casual chat messages. Everything is tracked using tickets. If a checkout system crashes or email goes down, you raise an Incident ticket to restore service immediately. But if you plan to upgrade a database or deploy new software, you raise a Change Request ticket, also called an RFC. This ensures everyone knows what is changing, when it happens, and how to roll back if something fails."
                    },
                    {
                        "slide_id": "sn-1-2",
                        "title": "The CMDB: Mapping Hardware, Cloud & Blast Radius",
                        "subtitle": "Connecting tickets to the actual servers and applications they affect",
                        "content_type": "hierarchy",
                        "bullets": [
                            "CMDB (Configuration Management Database): A digital inventory of every physical server, cloud database, API, and software application in the enterprise.",
                            "Configuration Items (CIs): Each individual component (e.g., 'db_oracle_prod_01') is cataloged as a CI.",
                            "Calculating the Blast Radius: When you link a CI to an incident or change ticket, ServiceNow automatically maps upstream and downstream dependencies.",
                            "Why this matters: If an engineer touches database server 'db_oracle_prod_01', they instantly see that mobile banking, checkout, and payroll all depend on it."
                        ],
                        "diagram": "cmdb_map",
                        "narration": "In large companies, servers don't live in isolation. ServiceNow uses the Configuration Management Database, or CMDB, as a master blueprint of the entire company's infrastructure. Each component is a Configuration Item, or CI. When you link a CI to a ticket, ServiceNow automatically calculates the blast radius—showing you exactly which business services and customer transactions could be affected."
                    }
                ]
            },
            {
                "id": "sn-mod-2",
                "title": "Module 2: How to Raise an Incident (Triage & Priority Matrix)",
                "summary": "Learn step-by-step how to log an incident ticket and calculate objective priority without human guesswork.",
                "slides": [
                    {
                        "slide_id": "sn-2-1",
                        "title": "Step-by-Step: How to Raise an Incident Ticket",
                        "subtitle": "From initial discovery through routing to the right resolver group",
                        "content_type": "lifecycle",
                        "bullets": [
                            "Step 1 - Click 'Create New': Navigate to Incidents in the left filter navigator.",
                            "Step 2 - Select Caller: Who is reporting the breakdown (e.g. Beth Anglin, Director of Core Banking).",
                            "Step 3 - Choose Category: Classify the failure (e.g. Database, Network, Software, Security).",
                            "Step 4 - Evaluate Severity: Set Impact (scope of damage) and Urgency (speed required). ServiceNow automatically calculates Priority.",
                            "Step 5 - Short Description: Summarize the problem clearly so on-call engineers know what happened in one glance.",
                            "Step 6 - Route to Assignment Group: Send the ticket to the specialized resolver team (e.g. Database Engineering)."
                        ],
                        "diagram": "incident_flow",
                        "narration": "Raising an incident in ServiceNow follows six simple steps. First, you open Create New Incident. Next, you select the Caller reporting the issue and pick the Category. Then you evaluate Impact and Urgency, which calculates the priority. Finally, you write a clear short description and assign the ticket to the specific resolver group, like Database Engineering. This routes the alert directly to the on-call engineer's pager."
                    },
                    {
                        "slide_id": "sn-2-2",
                        "title": "The Priority Formula: Impact × Urgency = Priority",
                        "subtitle": "Objective triage to ensure critical emergencies get handled within 1 hour",
                        "content_type": "matrix",
                        "bullets": [
                            "Impact (How big is the damage?): 1-High affects the entire business; 2-Medium affects a department; 3-Low affects a single person.",
                            "Urgency (How fast must it be fixed?): 1-High causes financial loss right now; 2-Medium can wait a few hours; 3-Low has no urgent deadline.",
                            "P1 Critical (High Impact + High Urgency): Triggers a strict 1-hour resolution deadline and sends emergency SMS alerts to executive leadership.",
                            "P2 High: 4-hour SLA deadline. P3 Moderate: 8-hour SLA business resolution.",
                            "Locked Field: In enterprise environments, the Priority field is intentionally read-only to prevent agents from downgrading tickets to dodge SLA penalties."
                        ],
                        "diagram": "matrix_grid",
                        "narration": "Just like hospital emergency rooms triage patients by severity, ServiceNow calculates ticket Priority mathematically: Impact times Urgency. If a core database outage halts all financial transactions, both Impact and Urgency are High. The system automatically marks it as a Priority 1 Critical emergency with a strict 1-hour resolution deadline."
                    }
                ]
            },
            {
                "id": "sn-mod-3",
                "title": "Module 3: Raising Change Requests (RFC) & Safe Ticket Resolution",
                "summary": "Master how to raise Change tickets for planned maintenance and the security difference between Work Notes and Comments.",
                "slides": [
                    {
                        "slide_id": "sn-3-1",
                        "title": "Change Management: How to Raise a Change Request (RFC)",
                        "subtitle": "Why engineers can never touch production without a plan and a rollback strategy",
                        "content_type": "workflow",
                        "bullets": [
                            "Why Change Requests? Over 80% of company outages are caused by rushed, uncoordinated changes. A Change Request prevents accidents.",
                            "Change Types: 'Normal Change' (scheduled maintenance reviewed by the Change Advisory Board - CAB) vs 'Emergency Change' (hotfix for an active P1 outage).",
                            "The Implementation Plan: Step-by-step technical instructions for applying the patch during an approved maintenance window.",
                            "The Backout (Rollback) Plan: The most critical requirement! If the patch introduces errors, what exact steps restore the previous working state within 5 minutes?"
                        ],
                        "diagram": "notes_comparison",
                        "narration": "Did you know that over eighty percent of corporate outages are caused by engineers making uncoordinated changes to production systems? That is why Change Management exists. Whenever you upgrade software or patch a database, you must raise a Change Request, or RFC. You specify the Change Type, the risk, the exact implementation steps, and most importantly, a tested Backout Plan to revert the system if anything goes wrong."
                    },
                    {
                        "slide_id": "sn-3-2",
                        "title": "Work Notes vs. Comments & Clean Resolution",
                        "subtitle": "Keeping internal technical secrets safe from public emails",
                        "content_type": "comparison",
                        "bullets": [
                            "Work Notes (Yellow Box): Strictly confidential. Visible only to internal IT engineers for code traces, IP addresses, and database commands.",
                            "Additional Comments (White Box): Public messages emailed directly to the caller and visible on the employee self-service portal.",
                            "Security Golden Rule: Never paste internal passwords, server IPs, or stack traces into Additional Comments!",
                            "Resolution Hygiene: When the fix is complete, set State to 'Resolved', pick 'Solved (Permanently)', and summarize what was restarted in Work Notes."
                        ],
                        "diagram": "notes_comparison",
                        "narration": "When communicating on tickets, remember the golden rule: Work Notes are private, while Additional Comments are public. Work Notes have a yellow box and are only seen by engineers for technical logs and server restarts. Additional Comments are emailed straight to the customer. When resolving a ticket, document the technical recovery in Work Notes and mark the state as Resolved."
                    }
                ]
            }
        ],
        "labs": [
            {
                "id": "lab-sn-01",
                "title": "Lab 1: Raise an Incident Ticket (P1 Database Outage)",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 7,
                "scenario": "A tier-1 Oracle production database connection pool has crashed in US-East. Financial transaction processing is completely halted. You must open a new incident form, classify it as a P1 Critical outage, provide a clear short description, and route it to Database Engineering.",
                "tool_type": "servicenow",
                "objectives": [
                    {
                        "id": "obj_navigate",
                        "title": "Navigate to Incident > Create New",
                        "description": "Click '➕ Create New' in the left navigator or 'New Incident' in the table to open the incident form.",
                        "field": "view",
                        "expected": "incident_form",
                        "hint": "Click '➕ Create New' in the left filter navigator."
                    },
                    {
                        "id": "obj_caller",
                        "title": "Select Caller: 'Beth Anglin'",
                        "description": "Identify the director reporting the database crash.",
                        "field": "caller_id",
                        "expected": "Beth Anglin",
                        "hint": "Select 'Beth Anglin' from the Caller dropdown."
                    },
                    {
                        "id": "obj_category",
                        "title": "Set Category to 'Database'",
                        "description": "Classify the ticket under Database infrastructure.",
                        "field": "category",
                        "expected": "Database",
                        "hint": "Choose 'Database' from the Category dropdown."
                    },
                    {
                        "id": "obj_impact_urgency",
                        "title": "Set Impact: '1 - High' and Urgency: '1 - High'",
                        "description": "Notice how the Priority field automatically recalculates to '1 - Critical'.",
                        "field": "priority",
                        "expected": "1 - Critical",
                        "hint": "Set Impact to '1 - High' and Urgency to '1 - High'."
                    },
                    {
                        "id": "obj_short_desc",
                        "title": "Provide Clear Short Description",
                        "description": "Summarize the failure mentioning the database outage.",
                        "field": "short_description",
                        "expected": "database",
                        "match_type": "contains",
                        "hint": "Enter 'Production Oracle DB connection pool failure in US-East'."
                    },
                    {
                        "id": "obj_assignment",
                        "title": "Route to 'Database Engineering' Resolver Group",
                        "description": "Send the ticket to Tier 2 database specialists.",
                        "field": "assignment_group",
                        "expected": "Database Engineering",
                        "hint": "Select 'Database Engineering' from Assignment Group."
                    }
                ]
            },
            {
                "id": "lab-sn-02",
                "title": "Lab 2: Raise a Change Request (RFC) for Production Patch",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 6,
                "scenario": "Database engineers have prepared a configuration patch for the Oracle database connection pool. You must raise a formal Change Request (RFC) specifying Change Type, Risk Assessment, Short Description, Implementation Plan, and Backout (Rollback) Plan.",
                "tool_type": "servicenow",
                "objectives": [
                    {
                        "id": "obj_chg_view",
                        "title": "Open Change Request Form",
                        "description": "Navigate to Change Requests in the left navigator or click 'Create Change' to open the RFC form.",
                        "field": "view",
                        "expected": "change_form",
                        "hint": "Click 'Change Requests' in the left navigator or 'Create Change'."
                    },
                    {
                        "id": "obj_chg_type",
                        "title": "Select Change Type: 'Normal' or 'Emergency'",
                        "description": "Choose Normal for scheduled maintenance or Emergency for urgent remediation.",
                        "field": "change_type",
                        "expected": "Normal",
                        "hint": "Select 'Normal' or 'Emergency' from the Type dropdown."
                    },
                    {
                        "id": "obj_chg_risk",
                        "title": "Set Risk Assessment: 'Moderate'",
                        "description": "Classify the risk level based on the maintenance window.",
                        "field": "risk",
                        "expected": "Moderate",
                        "hint": "Choose 'Moderate' (or 'High') from the Risk dropdown."
                    },
                    {
                        "id": "obj_chg_desc",
                        "title": "Enter Change Short Description",
                        "description": "State what will be upgraded or patched.",
                        "field": "short_description",
                        "expected": "database",
                        "match_type": "contains",
                        "hint": "Type 'Upgrade Oracle database connection pool and apply memory patch'."
                    },
                    {
                        "id": "obj_chg_impl",
                        "title": "Specify Implementation Plan",
                        "description": "Document the installation steps to apply during the window.",
                        "field": "implementation_plan",
                        "expected": "restart",
                        "match_type": "contains",
                        "hint": "Type 'Apply connection pool configuration update and restart listener during maintenance window'."
                    },
                    {
                        "id": "obj_chg_backout",
                        "title": "Specify Backout (Rollback) Plan",
                        "description": "Document how to revert safely if issues occur.",
                        "field": "backout_plan",
                        "expected": "revert",
                        "match_type": "contains",
                        "hint": "Type 'Revert configuration to previous backup and restore original listener settings'."
                    }
                ]
            },
            {
                "id": "lab-sn-03",
                "title": "Lab 3: Safely Resolve Incident with Root-Cause Work Notes",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 5,
                "scenario": "The database engineers have completed recycling the Oracle listener and verified connections are restored. You must update internal work notes, set the resolution code to 'Solved (Permanently)', and transition the incident state to 'Resolved'.",
                "tool_type": "servicenow",
                "objectives": [
                    {
                        "id": "obj_state",
                        "title": "Update State to 'Resolved'",
                        "description": "Transition ticket status from 'In Progress' to 'Resolved'.",
                        "field": "state",
                        "expected": "Resolved",
                        "hint": "Change the State dropdown to 'Resolved'."
                    },
                    {
                        "id": "obj_close_code",
                        "title": "Select Resolution Code: 'Solved (Permanently)'",
                        "description": "Document that the issue was fully fixed.",
                        "field": "close_code",
                        "expected": "Solved (Permanently)",
                        "hint": "Set Close Code to 'Solved (Permanently)'."
                    },
                    {
                        "id": "obj_work_notes",
                        "title": "Enter Resolution Notes in Work Notes",
                        "description": "Document technical recovery actions taken.",
                        "field": "work_notes",
                        "expected": "recycle",
                        "match_type": "contains",
                        "hint": "Type 'Recycled Oracle listener and verified latency restored to 2ms'."
                    }
                ]
            }
        ]
    },
    {
        "id": "jira-agile",
        "title": "Jira Software: Raising Stories, Bugs & Agile Boards",
        "tool": "Jira",
        "icon": "kanban",
        "badge": "Agile Certified",
        "category": "Product & Engineering",
        "description": "Learn how engineering teams work in Jira: how to raise User Stories vs Bug tickets, estimate complexity using Story Points, and track sprint tickets across Kanban/Scrum boards.",
        "duration": "20 mins",
        "level": "Beginner to Intermediate",
        "modules": [
            {
                "id": "jira-mod-1",
                "title": "Module 1: What is Jira? (Stories, Bugs & Tasks Explained)",
                "summary": "Understand how software development teams organize work using Epics, User Stories, Bugs, and Tasks.",
                "slides": [
                    {
                        "slide_id": "jira-1-1",
                        "title": "Jira: The Digital Whiteboard for Software Teams",
                        "subtitle": "Why modern software teams work in 2-week Sprints instead of giant monoliths",
                        "content_type": "concept",
                        "bullets": [
                            "What is Agile? Instead of spending an entire year building software in secret, teams deliver bite-sized working features every 2 weeks called a Sprint.",
                            "What is Jira? Atlassian's collaborative project management tool where developers, testers, and product managers plan what to build.",
                            "The Backlog: A prioritized list of ideas, features, and fixes waiting to be picked up in upcoming sprints.",
                            "Transparency: Everyone on the team sees who is working on what ticket and whether it is blocked or on track."
                        ],
                        "diagram": "jira_hierarchy",
                        "narration": "Welcome to Jira Software! In traditional software development, projects took months before customers saw anything. Today, high-performing engineering teams use Agile. They build software in short two-week cycles called Sprints. Jira acts as the digital whiteboard where teams organize their backlog and track daily progress."
                    },
                    {
                        "slide_id": "jira-1-2",
                        "title": "The Jira Ticket Types: Stories vs. Bugs vs. Tasks",
                        "subtitle": "Choosing the right ticket type to describe your software work",
                        "content_type": "hierarchy",
                        "bullets": [
                            "1. User Story: A new user capability written from the customer's perspective. Format: 'As a [shopper], I want [Apple Pay] so that [I can checkout in 1 tap]'.",
                            "2. Bug: A defect or mistake in existing code that must be repaired (e.g. 'Checkout crashes on iOS 17 with 500 error').",
                            "3. Task / Technical Chore: Work for a developer that doesn't change user UI (e.g. 'Upgrade Redis cache version to 7.2').",
                            "4. Epic: A parent container that bundles many stories together (e.g. 'Mobile Payment Overhaul 2026')."
                        ],
                        "diagram": "jira_hierarchy",
                        "narration": "To keep work clear, Jira provides specific ticket types. A User Story describes a new capability for customers. A Bug reports an unexpected breakdown in existing code with steps to reproduce it. And a Task represents technical groundwork. When you create an issue in Jira, choosing the right issue type helps the team prioritize effectively."
                    }
                ]
            },
            {
                "id": "jira-mod-2",
                "title": "Module 2: Story Points & The Active Scrum Board",
                "summary": "Learn how engineers estimate complexity using Fibonacci numbers and move tickets from To Do to Done.",
                "slides": [
                    {
                        "slide_id": "jira-2-1",
                        "title": "How to Raise a Ticket & Estimate Story Points",
                        "subtitle": "Why estimating relative effort works much better than guessing hours",
                        "content_type": "workflow",
                        "bullets": [
                            "How to Raise an Issue: Click '+ Create Issue', select Issue Type (Story or Bug), write a concise Summary, and assign to the target Sprint.",
                            "Why not hours? Human beings are terrible at guessing hours because bugs, meetings, and interruptions always occur.",
                            "Relative Effort: Story Points measure how complex, risky, and big a task is compared to other tasks.",
                            "Fibonacci Scale (1, 2, 3, 5, 8, 13): 1 point is trivial (change text); 5 points is moderate (build OAuth MFA login); 8+ points is very complex.",
                            "Sprint Velocity: If a team completes 30 points every 2 weeks, they commit to 30 points in the next sprint."
                        ],
                        "diagram": "kanban_board",
                        "narration": "How do software engineers estimate how long work will take? Instead of guessing exact hours, Agile teams use Story Points. Using the Fibonacci scale—like 1, 2, 3, 5, or 8—engineers rate relative complexity. A 5-point story represents moderate complexity that can comfortably be built and tested within a single sprint."
                    },
                    {
                        "slide_id": "jira-2-2",
                        "title": "The Active Sprint Board: Moving Cards from To Do to Done",
                        "subtitle": "Visualizing workflow columns and verifying quality before release",
                        "content_type": "workflow",
                        "bullets": [
                            "Column 1 - To Do: Ready and waiting to be picked up by a developer.",
                            "Column 2 - In Progress: Actively being coded or debugged right now.",
                            "Column 3 - Done: Tested in staging environment, approved by QA, and ready for release.",
                            "QA Sign-Off Notes: When transitioning a ticket to Done, engineers record testing notes confirming the feature was verified in staging."
                        ],
                        "diagram": "kanban_board",
                        "narration": "During an active sprint, the team uses the Scrum Board. Cards move visually from left to right: from To Do, to In Progress, and finally to Done. When an engineer completes a ticket, they transition it to Done and log a quick verification note explaining how it was tested in staging. This ensures quality across the team."
                    }
                ]
            }
        ],
        "labs": [
            {
                "id": "lab-jira-01",
                "title": "Lab 1: Raise a Jira Feature Story & Estimate Story Points",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 5,
                "scenario": "Your product manager asked you to raise a new user capability in Jira. Create a User Story for 'OAuth2 Multi-Factor Authentication', estimate it at 5 story points, and commit it to Sprint 24.",
                "tool_type": "jira",
                "objectives": [
                    {
                        "id": "obj_issue_type",
                        "title": "Select Issue Type: 'Story'",
                        "description": "Choose Story from the Jira issue type selector.",
                        "field": "issue_type",
                        "expected": "Story",
                        "hint": "Select 'Story' from the Issue Type dropdown."
                    },
                    {
                        "id": "obj_summary",
                        "title": "Enter Story Summary with Authentication Details",
                        "description": "Summarize the MFA user capability.",
                        "field": "summary",
                        "expected": "authentication",
                        "match_type": "contains",
                        "hint": "Enter 'Implement OAuth2 Multi-Factor Authentication for Enterprise SSO'."
                    },
                    {
                        "id": "obj_points",
                        "title": "Estimate Story Points to '5'",
                        "description": "Assign standard 5-point Fibonacci complexity.",
                        "field": "story_points",
                        "expected": "5",
                        "hint": "Choose '5' from the Story Points dropdown."
                    },
                    {
                        "id": "obj_sprint",
                        "title": "Assign Ticket to 'Sprint 24'",
                        "description": "Commit the user story into the upcoming sprint backlog.",
                        "field": "sprint",
                        "expected": "Sprint 24",
                        "hint": "Select 'Sprint 24' from the Sprint dropdown."
                    }
                ]
            },
            {
                "id": "lab-jira-02",
                "title": "Lab 2: Transition Issue on Agile Board & Log QA Notes",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 5,
                "scenario": "Developers have finished the session token migration for ticket PROJ-101. On the Sprint 24 Scrum Board, transition PROJ-101 from 'In Progress' to 'Done' and record the QA testing verification note.",
                "tool_type": "jira",
                "objectives": [
                    {
                        "id": "obj_board_status",
                        "title": "Transition Status to 'Done'",
                        "description": "Mark the ticket as completed on the active board.",
                        "field": "board_status",
                        "expected": "Done",
                        "hint": "Change the Status dropdown from 'In Progress' to 'Done'."
                    },
                    {
                        "id": "obj_qa_notes",
                        "title": "Log Testing & Verification Notes",
                        "description": "Document that the feature was tested in staging.",
                        "field": "resolution_notes",
                        "expected": "verified",
                        "match_type": "contains",
                        "hint": "Enter 'Tested in staging environment and verified session token migration passed QA'."
                    }
                ]
            }
        ]
    },
    {
        "id": "salesforce-crm",
        "title": "Salesforce Sales Cloud: Leads to Closed Deals",
        "tool": "Salesforce",
        "icon": "briefcase",
        "badge": "CRM Certified",
        "category": "Revenue Operations",
        "description": "Learn how enterprise businesses manage client relationships: convert inbound leads into customer accounts, forecast deals across pipeline stages, and close high-value contracts.",
        "duration": "18 mins",
        "level": "Beginner to Intermediate",
        "modules": [
            {
                "id": "sf-mod-1",
                "title": "Module 1: What is Salesforce? (Managing Customer Relationships)",
                "summary": "Understand Leads, Accounts, Contacts, and Opportunities in plain, everyday terms.",
                "slides": [
                    {
                        "slide_id": "sf-1-1",
                        "title": "Salesforce: The Central Operating System for Revenue",
                        "subtitle": "How companies track prospective buyers and convert them into loyal clients",
                        "content_type": "concept",
                        "bullets": [
                            "What is CRM? Customer Relationship Management—a digital directory that tracks every conversation, email, and deal with clients.",
                            "The Lead: Think of a Lead like a business card or contact form from someone who might want to buy from you.",
                            "The Conversion Triad: When a lead is verified as an active buyer, Salesforce converts it into 3 connected records:",
                            "1. Account (The Company, e.g. Acme Corp), 2. Contact (The Person, e.g. Jane Doe), 3. Opportunity (The Deal with dollar value)."
                        ],
                        "diagram": "sales_pipeline",
                        "narration": "Welcome to Salesforce Sales Cloud! In the business world, managing relationships is everything. Salesforce is the tool that powers global sales teams. Imagine collecting business cards at a conference. In Salesforce, that card is a Lead. Once that person says they want to purchase your product, you convert that Lead into a Company Account, a Person Contact, and an active Opportunity deal."
                    }
                ]
            },
            {
                "id": "sf-mod-2",
                "title": "Module 2: The Opportunity Pipeline & Closing Contracts",
                "summary": "Learn how deals advance through pipeline stages from initial quote to winning the contract.",
                "slides": [
                    {
                        "slide_id": "sf-2-1",
                        "title": "Opportunity Pipeline Chevron Stages",
                        "subtitle": "Tracking deal probability and forecasting enterprise revenue",
                        "content_type": "pipeline",
                        "bullets": [
                            "Prospecting (10% Probability): Early discussions to understand what the customer needs.",
                            "Qualification (25% Probability): Verifying that the client has approved budget and technical requirements.",
                            "Proposal / Price Quote (75% Probability): Presenting the formal commercial quote ($250,000 enterprise agreement).",
                            "Closed Won (100% Probability): Contract is signed, approved, and revenue is officially won!"
                        ],
                        "diagram": "sales_pipeline",
                        "narration": "An Opportunity represents potential money for the company. As salespeople talk with clients, the deal moves forward along a visual chevron pipeline. It starts in Prospecting, advances to Proposal when official pricing is delivered, and culminates in Closed Won when the contract is signed by the client's executives."
                    }
                ]
            }
        ],
        "labs": [
            {
                "id": "lab-sf-01",
                "title": "Lab 1: Qualify Lead and Create $250k Opportunity",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 5,
                "scenario": "Convert inbound enterprise prospect 'Acme Corp' into an active Opportunity valued at $250,000 in 'Proposal/Price Quote' stage.",
                "tool_type": "salesforce",
                "objectives": [
                    {
                        "id": "obj_account",
                        "title": "Set Account Name: 'Acme Corp'",
                        "description": "Select the enterprise company entity.",
                        "field": "account_name",
                        "expected": "Acme Corp",
                        "hint": "Select 'Acme Corp' in the Account field."
                    },
                    {
                        "id": "obj_amount",
                        "title": "Enter Deal Amount: $250,000",
                        "description": "Total contract value for enterprise cloud.",
                        "field": "amount",
                        "expected": "250000",
                        "hint": "Enter 250000 or $250,000."
                    },
                    {
                        "id": "obj_stage",
                        "title": "Set Stage Gate to 'Proposal/Price Quote'",
                        "description": "Advance the deal forward in the sales pipeline.",
                        "field": "stage",
                        "expected": "Proposal/Price Quote",
                        "hint": "Select 'Proposal/Price Quote' from the Stage selector."
                    }
                ]
            },
            {
                "id": "lab-sf-02",
                "title": "Lab 2: Finalize Enterprise Contract & Close-Won Deal",
                "difficulty": "Hands-On Practical",
                "estimated_minutes": 5,
                "scenario": "Acme Corp executives have approved the pricing and signed the Master Services Agreement. Advance the Opportunity pipeline stage to 'Closed Won' and record the contract confirmation notes.",
                "tool_type": "salesforce",
                "objectives": [
                    {
                        "id": "obj_sf_close_stage",
                        "title": "Advance Stage Gate to 'Closed Won'",
                        "description": "Mark the deal as officially won in the pipeline.",
                        "field": "stage",
                        "expected": "Closed Won",
                        "hint": "Select 'Closed Won' from the Stage selector."
                    },
                    {
                        "id": "obj_sf_contract_notes",
                        "title": "Record Contract Confirmation Notes",
                        "description": "Confirm that the signed agreement has been approved.",
                        "field": "contract_notes",
                        "expected": "contract",
                        "match_type": "contains",
                        "hint": "Enter 'Signed contract received from Acme Corp and approved by legal'."
                    }
                ]
            }
        ]
    }
]


def load_all_courses() -> List[Dict[str, Any]]:
    """Return all built-in courses combined with dynamically ingested custom courses."""
    courses = list(DEFAULT_COURSES)
    if os.path.exists(CUSTOM_COURSES_DIR):
        for fname in os.listdir(CUSTOM_COURSES_DIR):
            if fname.endswith(".json"):
                fpath = os.path.join(CUSTOM_COURSES_DIR, fname)
                try:
                    with open(fpath, "r", encoding="utf-8") as f:
                        custom_course = json.load(f)
                        courses.append(custom_course)
                except Exception as e:
                    print(f"Error loading custom course {fname}: {e}")
    return courses


def get_course_by_id(course_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve a single course by its unique ID."""
    all_courses = load_all_courses()
    for c in all_courses:
        if c["id"] == course_id:
            return c
    return None


def save_custom_course(course_data: Dict[str, Any]) -> str:
    """Save an AI-ingested custom course to JSON disk storage."""
    cid = course_data.get("id") or f"custom-{len(os.listdir(CUSTOM_COURSES_DIR)) + 1}"
    course_data["id"] = cid
    file_path = os.path.join(CUSTOM_COURSES_DIR, f"{cid}.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(course_data, f, indent=2)
    return cid
