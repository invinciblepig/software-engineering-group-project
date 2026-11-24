import { Amplify } from "aws-amplify";

// Amplify.configure({
//   Auth: {
//     Cognito: {
//       userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID!,
//       userPoolClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID!,
//     },
//   },
// });

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: "us-east-2_hDkN8s0pL",
      userPoolClientId: "2tsek9m5tcjb8rh57144aivfiv",
    },
  },
});