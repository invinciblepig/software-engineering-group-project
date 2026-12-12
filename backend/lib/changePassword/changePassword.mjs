import {
  CognitoIdentityProviderClient,
  ChangePasswordCommand
} from "@aws-sdk/client-cognito-identity-provider";


const cognito = new CognitoIdentityProviderClient({
  region: "us-east-2"
});

export const handler = async (event) => {
  try {
    const authorization =
      event.headers?.authorization ||
      event.headers?.Authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new Error("Missing authorization token");
    }

    const accessToken = authorization.substring(7);


    const body = typeof event.body === "string"
      ? JSON.parse(event.body)
      : event.body || {};

    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      throw new Error("Missing current or new password");
    }

    const command = new ChangePasswordCommand({
      AccessToken: accessToken,
      PreviousPassword: currentPassword,
      ProposedPassword: newPassword
    });

    await cognito.send(command);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: "Password successfully changed."
      })
    };

  } catch (error) {
    console.error("PASSWORD CHANGE ERROR:", error);

    return {
      statusCode: 400,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: error.message,
        errorName: error.name
      })
    };
  }
};