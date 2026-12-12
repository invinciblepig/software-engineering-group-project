import { config } from './config.mjs'
import mysql from 'mysql2'
import { CognitoIdentityProviderClient, ChangePasswordCommand } from "@aws-sdk/client-cognito-identity-provider";
import { CognitoJwtVerifier } from "aws-jwt-verify";


const verifier = CognitoJwtVerifier.create({
    userPoolId: "us-east-2_hDkN8s0pL",
    tokenUse: "access",
    clientId: "2tsek9m5tcjb8rh57144aivfiv"
});

var pool = mysql.createPool({
  host: config.host,
  user: config.user,
  password: config.password,
  database: config.database
})

const cognito = new CognitoIdentityProviderClient({
  region: "us-east-2"
});

export const handler = async (event) => {
  // check if token valid
  let accessToken;
  try {
    const authorization = event.headers?.authorization || event.headers?.Authorization;

    if (!authorization?.startsWith("Bearer ")) {
        throw new Error("Missing token");
    }

    accessToken = authorization.substring(7);
    
  } catch (error) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        message: "Unable to change password. Check your current password and new password requirements."
      })
  }}
   
  try {
    const body = JSON.parse(event.body || "{}");
    const currentPassword = body.currentPassword;
    const newPassword = body.newPassword;

  if (!currentPassword || !newPassword) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        message: "Incomplete password fields."
      })
    };
  }

  const command = new ChangePasswordCommand({
    AccessToken: accessToken,
    PreviousPassword: currentPassword,
    ProposedPassword: newPassword
  });

  await cognito.send(command);

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: "Password successfully changed."
    })
  };
  } catch (error) {
    console.error("Password change failed:", error.name);

    return {
      statusCode: 400,
      body: JSON.stringify({
        message: "Unable to change password. Check your current password and new password requirements."
      })
    };
  }
};