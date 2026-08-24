# InterviewIQ — Database ER Diagram

This diagram renders automatically on GitHub. To view it elsewhere, paste the code block into the [Mermaid Live Editor](https://mermaid.live).

```mermaid
erDiagram
    USER ||--o{ INTERVIEW : "attempts"
    USER ||--o{ RESUME : "uploads"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ ACHIEVEMENT : "unlocks"
    USER }o--o{ BADGE : "earns (via Achievement)"

    COMPANY ||--o{ QUESTION : "has"
    COMPANY ||--o{ INTERVIEW : "targeted by"

    QUESTION ||--o{ INTERVIEW_RESPONSE : "answered in"
    INTERVIEW ||--|{ INTERVIEW_RESPONSE : "contains"

    BADGE ||--o{ ACHIEVEMENT : "unlocked as"

    USER ||--o{ ANALYTICS : "tracked daily"
    COMPANY ||--o{ ANALYTICS_COMPANY_SCORE : "scored within"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string authProvider
        string role
        boolean isBlocked
        boolean isEmailVerified
        ObjectId resume FK
        object gamification
        object preferences
        object profile
    }

    COMPANY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        string difficulty
        object hiringProcess
        array frequentlyAskedTopics
        array recommendedPreparation
        number popularityScore
    }

    QUESTION {
        ObjectId _id PK
        string text
        string category
        string topic
        string difficulty
        ObjectId company FK
        boolean isDailyChallenge
        number usageCount
    }

    INTERVIEW {
        ObjectId _id PK
        ObjectId user FK
        ObjectId company FK
        string type
        string status
        number totalQuestions
        number questionsAttempted
        array responses
        object summary
        date completedAt
    }

    INTERVIEW_RESPONSE {
        ObjectId question FK
        string transcript
        string audioUrl
        boolean wasSkipped
        object evaluation
    }

    RESUME {
        ObjectId _id PK
        ObjectId user FK
        string fileUrl
        object parsedData
        number atsScore
        array missingSkills
        array suggestions
        number version
        boolean isActive
    }

    ANALYTICS {
        ObjectId _id PK
        ObjectId user FK
        date date
        number interviewsCompleted
        number questionsAttempted
        number averageOverallScore
        array topicScores
        array companyScores
        number xpEarned
    }

    BADGE {
        ObjectId _id PK
        string name UK
        string description
        string category
        object criteria
        number xpReward
        string rarity
    }

    ACHIEVEMENT {
        ObjectId _id PK
        ObjectId user FK
        ObjectId badge FK
        date unlockedAt
        boolean seen
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId user FK
        string type
        string title
        string message
        boolean isRead
    }
```

## Relationship notes

- **User → Interview**: one-to-many. Each interview belongs to exactly one user and optionally references a `Company` for company-specific sessions.
- **Interview → InterviewResponse**: embedded sub-documents (not a separate collection) — each response references a `Question` by ID and stores a snapshot of the question text alongside the AI evaluation.
- **User → Resume**: one-to-many with versioning. `User.resume` points to the currently active version; older versions remain queryable via `Resume.version` and `isActive: false`.
- **Badge → Achievement → User**: `Badge` defines unlock criteria and rewards (a catalog, admin-managed conceptually). `Achievement` is the join collection recording *when* a specific user unlocked a specific badge — this avoids duplicating badge metadata per user.
- **Analytics**: one document per user per day (unique compound index on `user + date`), with embedded arrays for per-topic and per-company running averages — powers all dashboard/analytics chart aggregations without needing to re-scan the full `Interview` collection on every request.
- **Company → Question**: optional reference — most questions are generic (HR/Technical), while `Company-Specific` category questions reference a `Company`.
