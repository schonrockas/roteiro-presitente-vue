#!/usr/bin/env groovy
pipeline {
    agent any
    tools {nodejs "NodeJS20"}
    environment {        
        DOCKER_REGISTRY = 'dockerhub.camara.leg.br'
        CAMARA_AREA = 'coleg-seleg'
        KUBERNETES_REPO = 'kubernetes-selep'               
    }
    stages {
        stage('Git checkout') {
            steps {
                checkout scm
                script {
                    def packageJSON = readJSON file: 'package.json'
                    VERSAO = packageJSON.version
                    IMAGE = packageJSON.name
                    echo ">>> AMBIENTE A SER PUBLICADO ${ENVIRONMENT}"
                    echo "Branch: ${BRANCH}"
                    echo VERSAO
                    def isSnapshot = VERSAO.contains('SNAPSHOT')
                    echo isSnapshot.toString()

                    DOCKER_TAG = "${GIT_COMMIT.take(7)}"
                    
                    if (env.ENVIRONMENT == 'TESTE') {                                                
                        RUN_TARGET = "build-tes"
                        KUBERNETES_DIR = "tes"
                    }
                    if (env.ENVIRONMENT == 'HOM') {                        
                        KUBERNETES_DIR = "hom"
                        RUN_TARGET = "build-hom"                        
                    }
                    if (env.ENVIRONMENT == 'PRODUCAO') {                        
                        KUBERNETES_DIR = "prod"                        
                        RUN_TARGET = "build-prod"
                    }
                }
            }
        }
        stage('Instala as dependencias do projeto') {
             steps {
                 sh "npm config set registry https://hub.camara.gov.br/repository/npm-camara/ && npm install"
             }
        }
        stage('Compilação e testes') {
            when {
                expression {
                    return !VERSAO.contains('SNAPSHOT')
                }
            }
            steps {
                // sh "npm run test:run"
                sh "npm run ${RUN_TARGET}"
            }
        }
        stage('Imagem Docker') {
            steps {
                withDockerRegistry([credentialsId: 'c34117dc-5fa1-46f8-8ebb-f1cf0b2254c4', url: 'https://dockerhub.camara.leg.br/']) {
                    script {
                        imagem = docker.build("${DOCKER_REGISTRY}/${CAMARA_AREA}/${IMAGE}:${DOCKER_TAG}", "./")
                        imagem.push()
                   }
                }
            }
        }
        stage('Deploy') {
            steps {
                patchKubernetes reponame: "${KUBERNETES_REPO}",
                        branch: "master",
                        path: "${IMAGE}/${KUBERNETES_DIR}",
                        file: "deployment.yaml",
                        container: "${IMAGE}",
                        kind: "Deployment",
                        image: "${DOCKER_REGISTRY}/${CAMARA_AREA}/${IMAGE}",
                        tag: "${DOCKER_TAG}"
            }
        }
    }
    post {
        always {
            script {
                echo "FIM"
            }
        }
    }
}
