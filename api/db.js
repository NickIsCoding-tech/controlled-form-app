import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = "signups";

const dynamoEndpoint = process.env.DYNAMO_ENDPOINT || "http://localhost:8000";

const client = new DynamoDBClient({
  region: "us-east-1",
  endpoint: dynamoEndpoint,
  credentials: {
    accessKeyId: "fakeKey",
    secretAccessKey: "fakeSecret",
  },
});

const docClient = DynamoDBDocumentClient.from(client);

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createTableIfNeeded() {
  const command = new CreateTableCommand({
    TableName: TABLE_NAME,
    AttributeDefinitions: [
      { AttributeName: "id", AttributeType: "S" },
      { AttributeName: "category", AttributeType: "S" },
    ],
    KeySchema: [
      { AttributeName: "id", KeyType: "HASH" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "category-index",
        KeySchema: [
          { AttributeName: "category", KeyType: "HASH" },
        ],
        Projection: {
          ProjectionType: "ALL",
        },
      },
    ],
    BillingMode: "PAY_PER_REQUEST",
  });

  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      await client.send(command);
      console.log("signups table created");
      return;
    } catch (error) {
      if (error.name === "ResourceInUseException") {
        console.log("signups table already exists");
        return;
      }

      console.log(`table creation attempt ${attempt} failed`);
      await wait(3000);
    }
  }
}

export async function getAllSignups() {
  const command = new ScanCommand({
    TableName: TABLE_NAME,
  });

  const response = await docClient.send(command);
  return response.Items || [];
}

export async function saveSignup(signup) {
  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: signup,
  });

  await docClient.send(command);
  return signup;
}

export async function getSignupsByCategory(category) {
  const command = new QueryCommand({
    TableName: TABLE_NAME,
    IndexName: "category-index",
    KeyConditionExpression: "category = :category",
    ExpressionAttributeValues: {
      ":category": category,
    },
  });

  const response = await docClient.send(command);
  return response.Items || [];
}