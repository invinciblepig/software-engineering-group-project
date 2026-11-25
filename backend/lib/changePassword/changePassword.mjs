import { CognitoIdentityProviderClient, ChangePasswordCommand } from "@aws-sdk/client-cognito-identity-provider";
import { CognitoJwtVerifier } from "aws-jwt-verify";

const verifier = CognitoJwtVerifier.create({
    userPoolId: "us-east-2_hDkN8s0pL",
    tokenUse: "access",
    clientId: "YOUR_NEW_CLIENT_ID"
});

const cognito = new CognitoIdentityProviderClient({
  region: "us-east-2"
});

export const handler = async (event) => {
  // check if token valid
  try {
    const authorization = event.headers?.authorization;

    if (!authorization?.startsWith("Bearer ")) {
        throw new Error("Missing token");
    }

    const token = authorization.substring(7);
    const payload = await verifier.verify(token);

    return {
        valid: true,
    };

  } catch (error) {
    return {
        valid: false
    };
  }
   
  try {
    const body = JSON.parse(event.body || "{}");
    const currentPassword = body.currentPassword;
    const newPassword = body.newPassword;

  const authorization = event.headers?.authorization || event.headers?.Authorization;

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