# GitHub review threads with gh

List the threads with their ids and comments:

```sh
gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){pullRequest(number:$n){reviewThreads(first:100){nodes{id isResolved comments(first:20){nodes{databaseId path line body author{login}}}}}}}}' -F o=OWNER -F r=REPO -F n=NUMBER
```

Reply to a review comment (its `databaseId`):

```sh
gh api -X POST repos/OWNER/REPO/pulls/NUMBER/comments/COMMENT_ID/replies -f body='…'
```

Resolve a thread (its `id`):

```sh
gh api graphql -f query='mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -F t=THREAD_ID
```
