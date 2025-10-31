flowchart TD
  A[App Launch] --> B[POST api device register token]
  B --> C[Store token in Firestore]
  C --> D[ACK to App]
  D --> E[Ready for notifications]
  E --> F[Cron Job Trigger]
  F --> G[Query Firestore for tokens]
  G --> H{Local time between 9 AM and 11 PM}
  H -->|Yes| I[Add random delay]
  H -->|No| J[Skip notification]
  I --> K[Send notification via FCM]
  K --> E
  L[User opens Curtain Share Extension] --> M[POST api summarize with text]
  M --> N[Call OpenAI API]
  N --> O[Return summary to App]
  O --> P[Display summary]
  P --> Q[End]