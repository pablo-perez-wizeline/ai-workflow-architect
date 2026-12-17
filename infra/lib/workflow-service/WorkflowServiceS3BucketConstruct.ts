import { RemovalPolicy, Stack } from 'aws-cdk-lib'
import { Bucket } from 'aws-cdk-lib/aws-s3'
import { Construct } from 'constructs'

/**
 *
 */
export class WorkflowServiceS3BucketConstruct extends Construct {
  public s3Bucket: Bucket

  /**
   *
   */
  constructor(scope: Construct, id: string) {
    super(scope, id)
    this.s3Bucket = this.createBucket(scope, id)
  }

  /**
   *
   */
  private createBucket(scope: Construct, id: string): Bucket {
    // S3 names are global: include account and region so the name is unique per deployment
    const { account, region } = Stack.of(scope)
    const constructId = `${id}-BucketV3`.toLowerCase()
    // Lowercase only the id: account/region may be unresolved CDK tokens that must not be altered
    // S3 limit is 63 chars. Reserve: "-" + 12-digit account + "-" + longest region (14, ap-southeast-N) = 28
    const maxIdLength = 63 - 28
    const idPart = id.toLowerCase().slice(0, maxIdLength).replace(/-+$/, '')
    const bucketName = `${idPart}-${account}-${region}`
    const bucket = new Bucket(scope, constructId, {
      bucketName,
      publicReadAccess: false,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    })

    bucket.applyRemovalPolicy(RemovalPolicy.DESTROY)

    return bucket
  }
}
