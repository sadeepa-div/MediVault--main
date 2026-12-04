pipeline {
    agent { label 'rootless-docker' }

    triggers {
        pollSCM('* * * * *')
    }

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    environment {
        IMAGE_NAME = 'medivault--main-app'
        COMPOSE_PROJECT = 'medivault--main'
        DOCKERHUB_REPO = 'prabhathb1110/medivault'
    }

    stages {

        stage('Checkout Source Code') {
            steps {
                git branch: 'main',
                    poll: true,
                    changelog: true,
                    url: 'https://github.com/sadeepa-div/MediVault--main.git'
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
                    docker compose -p "$COMPOSE_PROJECT" build
                '''
            }
        }

        stage('Deploy Local Application') {
            steps {
                sh '''
                    docker compose -p "$COMPOSE_PROJECT" up -d --wait db

                    docker compose -p "$COMPOSE_PROJECT" up -d \
                    --no-deps --force-recreate --no-build \
                    --pull never --wait app
                '''
            }
        }

        stage('Check Containers') {
            steps {
                sh '''
                    docker compose -p "$COMPOSE_PROJECT" ps
                '''
            }
        }

        stage('Test Application') {
            steps {
                sh '''
                    curl --fail --silent --show-error \
                    http://127.0.0.1:5000/ -o /dev/null

                    echo "Local application test successful"
                '''
            }
        }

        stage('Push Docker Image to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKERHUB_USERNAME',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        export DOCKER_HOST="${DOCKER_HOST:-$(docker context inspect --format '{{.Endpoints.docker.Host}}')}"
                        unset DOCKER_CONTEXT

                        export DOCKER_CONFIG="$(mktemp -d)"
                        trap 'rm -rf "$DOCKER_CONFIG"' EXIT

                        printf '%s' "$DOCKERHUB_TOKEN" | \
                        docker login -u "$DOCKERHUB_USERNAME" --password-stdin

                        docker tag "$IMAGE_NAME:latest" "$DOCKERHUB_REPO:latest"

                        docker tag "$IMAGE_NAME:latest" "$DOCKERHUB_REPO:$BUILD_NUMBER"

                        docker push "$DOCKERHUB_REPO:$BUILD_NUMBER"
                        docker push "$DOCKERHUB_REPO:latest"

                        docker logout

                        echo "Docker image pushed successfully"
                    '''
                }
            }
        }

        stage('Deploy to Azure using Ansible') {
            steps {
                input message: 'Approve MediVault Azure deployment?'

                sh '''
                    cd ansible

                   ansible-playbook \
-i /home/user/MediVault/MediVault--main/ansible/inventory.ini \
deploy-medivault.yml \
-e "medivault_image=$DOCKERHUB_REPO:$BUILD_NUMBER"
                '''
            }
        }
    }

    post {
        success {
            echo 'MediVault CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'MediVault CI/CD pipeline failed!'
        }

        always {
            sh 'rm -f .env'
        }
    }
}
