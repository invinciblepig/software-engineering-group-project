import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs'
import * as apigw from "aws-cdk-lib/aws-apigateway"
import * as lambda from "aws-cdk-lib/aws-lambda"
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'node:path'
import * as ec2 from 'aws-cdk-lib/aws-ec2'
import { Duration } from 'aws-cdk-lib'

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props)

    const vpc = ec2.Vpc.fromVpcAttributes(this, 'VPC', {
          vpcId: 'vpc-0d67bbc509d95c3fb',                                                                         // Replace with your VPC ID
          availabilityZones: ['us-east-2a', 'us-east-2b', 'us-east-2c'],                                          // Replace with your AZs
          privateSubnetIds: ['subnet-0ef87a81ca264aa13', 'subnet-0f3ce190b9fd1e2cb', 'subnet-0d3dfb5f1a9fef0e6'], // Replace with your private subnet IDs
    })

    const securityGroup = ec2.SecurityGroup.fromSecurityGroupId(this, 'SG', 'sg-0942e14cdd6dadf16', {             // Find your security group
        mutable: false
    })

    // NOTE: You First have to add RDS_USER and RDS_PASSWORD to 
    // your environment variables for your account. Same with RDS_DATABASE and RDS_HOST
    const rdsUser     = process.env.RDS_USER!
    const rdsPassword = process.env.RDS_PASSWORD!
    const rdsDatabase = process.env.RDS_DATABASE!
    const rdsHost     = process.env.RDS_HOST!

    // generic default handler for any API function that doesn't get its own Lambda method
    const default_fn = new lambdaNodejs.NodejsFunction(this, 'LambdaDefaultFunction', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'default.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'default')),
      vpc: vpc,                                                             // Reference the VPC defined above
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    const api_endpoint = new apigw.LambdaRestApi(this, `donationapi`, {
      handler: default_fn,
      restApiName: `DonationAPI`, 
      proxy: false,
      defaultCorsPreflightOptions: {                                        // Optional BUT very helpful: Add CORS configuration 
        allowOrigins: apigw.Cors.ALL_ORIGINS,
        allowMethods: apigw.Cors.ALL_METHODS,
        allowHeaders: apigw.Cors.DEFAULT_HEADERS,
      },
    })

    // Create a resource (e.g., '/donation')
    const donationResource = api_endpoint.root.addResource('donation')
    const checkTokenResource = donationResource.addResource('checkToken')
    const loginDCResource = donationResource.addResource('logindc')
    const registerdcResource = donationResource.addResource('registerdc')
    const removeDCResource = donationResource.addResource('removedc')
    const listDCResource = donationResource.addResource('listdc')
    const showDonationCenterDashboardResource = donationResource.addResource('showDonationCenterDashboard')
    const addWishlistItemResource = donationResource.addResource('addWishlistItem')

    const addCategoryResource = donationResource.addResource('addcat')
    const removeCategoryResource = donationResource.addResource('removecat')
    const changePasswordResource = donationResource.addResource('changePassword')
    const showOrganizationDashboardResource = donationResource.addResource('organizationDashboard')

    const mapDCResource = donationResource.addResource('mapdc')
    const searchDCResource = donationResource.addResource('searchdc')
    const removeWLIResource = donationResource.addResource('removewli')
    const addInventoryItemResource = donationResource.addResource('addinvitem')


    // https://github.com/aws/aws-cdk/blob/main/packages/aws-cdk-lib/aws-apigateway/README.md
    const integration_parameters = { 
       proxy: false,
       passthroughBehavior: apigw.PassthroughBehavior.WHEN_NO_MATCH,
       
       integrationResponses: [
          {
            // Successful response from the Lambda function, no filter defined
            statusCode: '200',
            responseTemplates: {
              'application/json': '$input.json(\'$\')',       // should just pass JSON through untouched
            },
            responseParameters: {
                'method.response.header.Content-Type':                      "'application/json'",
                'method.response.header.Access-Control-Allow-Origin':       "'*'",
                'method.response.header.Access-Control-Allow-Credentials':  "'true'"
            },
          },
          {
            // For errors, we check if the error message is not empty, get the error data
            selectionPattern: '(\n|.)+',
            statusCode: "400",
            responseTemplates: {
              'application/json': JSON.stringify({ state: 'error', message: "$util.escapeJavaScript($input.path('$.errorMessage'))" })
          },
            responseParameters: {
                'method.response.header.Content-Type':                      "'application/json'",
                'method.response.header.Access-Control-Allow-Origin':       "'*'",
                'method.response.header.Access-Control-Allow-Credentials':  "'true'"
            },
          }
        ]
      }


    const response_parameters = {
   methodResponses: [
    {
      // Successful response from the integration
      statusCode: '200',
      // Define what parameters 
      responseParameters: {
        'method.response.header.Content-Type': true,
        'method.response.header.Access-Control-Allow-Origin': true,
        'method.response.header.Access-Control-Allow-Credentials': true
      },

    },
    {
      // Same thing for the error responses
      statusCode: '400',
      responseParameters: {
        'method.response.header.Content-Type': true,
        'method.response.header.Access-Control-Allow-Origin': true,
        'method.response.header.Access-Control-Allow-Credentials': true
      },
 
    }
  ]
    }

    // Path parameter specific configurations - use proxy integration for path parameters
    const path_parameter_integration = {
      proxy: true
    }

    const path_response_parameters = {
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Content-Type': true,
            'method.response.header.Access-Control-Allow-Origin': true,
            'method.response.header.Access-Control-Allow-Credentials': true
          }
        },
        {
          statusCode: '400',
          responseParameters: {
            'method.response.header.Content-Type': true,
            'method.response.header.Access-Control-Allow-Origin': true,
            'method.response.header.Access-Control-Allow-Credentials': true
          }
        }
      ]
    }

    // Add a POST method to the '/donation/checkToken' resource
    const checkToken_fn = new lambdaNodejs.NodejsFunction(this, 'CheckToken', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'checkToken.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'checkToken')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    checkTokenResource.addMethod('POST', new apigw.LambdaIntegration(checkToken_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/logindc' resource
    const loginDonationCenter_fn = new lambdaNodejs.NodejsFunction(this, 'LoginDonationCenter', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'logindc.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'loginDonationCenter')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    loginDCResource.addMethod('POST', new apigw.LambdaIntegration(loginDonationCenter_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/registerdc' resource
    const registerDonationCenter_fn = new lambdaNodejs.NodejsFunction(this, 'RegisterDonationCenter', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'registerdc.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'registerDonationCenter')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    registerdcResource.addMethod('POST', new apigw.LambdaIntegration(registerDonationCenter_fn, integration_parameters), response_parameters)
    
    // Add a POST method to the '/donation/removedc' resource
    const removeDonationCenter_fn = new lambdaNodejs.NodejsFunction(this, 'RemoveDonationCenter', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'removedc.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'removeDonationCenter')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    removeDCResource.addMethod('POST', new apigw.LambdaIntegration(removeDonationCenter_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/listdc' resource
    const listDonationCenters_fn = new lambdaNodejs.NodejsFunction(this, 'ListDonationCenters', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'listdc.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'listDonationCenters')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    listDCResource.addMethod('POST', new apigw.LambdaIntegration(listDonationCenters_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/addcat' resource
    const addCategory_fn = new lambdaNodejs.NodejsFunction(this, 'AddCategory', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'addcat.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'addCategory')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    addCategoryResource.addMethod('POST', new apigw.LambdaIntegration(addCategory_fn, integration_parameters), response_parameters)
  
    // Add a POST method to the '/donation/removecat' resource
    const removeCategory_fn = new lambdaNodejs.NodejsFunction(this, 'RemoveCategory', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'removecat.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'removeCategory')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    removeCategoryResource.addMethod('POST', new apigw.LambdaIntegration(removeCategory_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/changePassword' resource
    const changePassword_fn = new lambdaNodejs.NodejsFunction(this, 'ChangePassword', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'changePassword.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'changePassword')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    changePasswordResource.addMethod('POST', new apigw.LambdaIntegration(changePassword_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/organizationDashboard' resource
    const showOrganizationDashboard_fn = new lambdaNodejs.NodejsFunction(this, 'ShowOrganizationDashboard', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'organizationDashboard.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'showOrganizationDashboard')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    showOrganizationDashboardResource.addMethod('POST', new apigw.LambdaIntegration(showOrganizationDashboard_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/mapdc' resource
    const mapDonationCenters_fn = new lambdaNodejs.NodejsFunction(this, 'MapDonationCenters', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'mapdc.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'mapDonationCenters')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    mapDCResource.addMethod('POST', new apigw.LambdaIntegration(mapDonationCenters_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/searchdc' resource
    const searchDonationCenters_fn = new lambdaNodejs.NodejsFunction(this, 'SearchDonationCenters', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'searchdc.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'searchDonationCenters')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    searchDCResource.addMethod('POST', new apigw.LambdaIntegration(searchDonationCenters_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/removewli' resource
    const removeWishlistItem_fn = new lambdaNodejs.NodejsFunction(this, 'RemoveWishlistItem', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'removewli.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'removeWishlistItem')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    removeWLIResource.addMethod('POST', new apigw.LambdaIntegration(removeWishlistItem_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/addinvitem' resource
    const addInventoryItem_fn = new lambdaNodejs.NodejsFunction(this, 'AddInventoryItem', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'addinvitem.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'addInventoryItem')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    addInventoryItemResource.addMethod('POST', new apigw.LambdaIntegration(addInventoryItem_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/showDonationCenterDashboard' resource
    const showDonationCenterDashboard_fn = new lambdaNodejs.NodejsFunction(this, 'ShowDonationCenterDashboard', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'showDonationCenterDashboard.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'showDonationCenterDashboard')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    showDonationCenterDashboardResource.addMethod('POST', new apigw.LambdaIntegration(showDonationCenterDashboard_fn, integration_parameters), response_parameters)

    // Add a POST method to the '/donation/addWishlistItem' resource
    const addWishlistItem_fn = new lambdaNodejs.NodejsFunction(this, 'addWishlistItem', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'addWishlistItem.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, 'addWishlistItem')),
      vpc: vpc,                                                             // Reference the VPC defined above
      environment: {
          // Define your environment variables here
          RDS_USER: process.env.RDS_USER!,
          RDS_PASSWORD: process.env.RDS_PASSWORD!,
          RDS_DATABASE: process.env.RDS_DATABASE!,
          RDS_HOST: process.env.RDS_HOST!
        },
      securityGroups: [securityGroup],                                      // Associate the security group
      timeout: Duration.seconds(3),                                         // Example timeout, adjust as needed
    })

    addWishlistItemResource.addMethod('POST', new apigw.LambdaIntegration(addWishlistItem_fn, integration_parameters), response_parameters)

  }
}