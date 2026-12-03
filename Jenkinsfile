pipeline {
    agent { label 'rootless-docker' }

    triggers {
        pollSCM('* * * * *')
    }

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    stages {

        stage('Checkout Source Code') {
            steps {
                checkout scm
            }
        }

        stage('Configure Environment') {
            steps {
                sh '''
                    test -f /home/user/MediVault/MediVault--main/.env
                    install -m 600 /home/user/MediVault/MediVault--main/.env .env
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    docker compose -p medivault--main build
                '''
            }
        }

        stage('Deploy Application') {
            steps {
                sh '''
                    docker compose -p medivault--main up -d --wait
                '''
            }
        }

        stage('Check Containers') {
            steps {
                sh '''
                    docker compose -p medivault--main ps
                '''
            }
        }

        stage('Verify Deployed Image') {
            steps {
                sh '''
                    BUILT_IMAGE=$(docker image inspect medivault--main-app:latest --format '{{.Id}}')

                    RUNNING_IMAGE=$(docker inspect medivault--main-app-1 --format '{{.Image}}')

                    test "$BUILT_IMAGE" = "$RUNNING_IMAGE"

                    echo "Correct Docker image deployed"
                '''
            }
        }

        stage('Test Application') {
            steps {
                sh '''
                    curl --fail http://localhost:5000/
                '''
            }
        }
    }

    post {
        success {
            echo 'MediVault deployed successfully!'
        }

        failure {
            echo 'MediVault deployment failed!'
        }

        always {
            sh 'rm -f .env'
        }
    }
}