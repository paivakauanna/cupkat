# Imagem única para a nuvem: o backend (Spring) entrega a API e o site (Angular).
# Em casa continua igual: docker-compose.yml + iniciar.bat.

# 1) Site
FROM node:24-alpine AS site
WORKDIR /site
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# 2) Backend, já com o site dentro de /static
FROM eclipse-temurin:25-jdk AS api
WORKDIR /app
COPY backend/ .
COPY --from=site /site/dist/frontend/browser/ src/main/resources/static/
RUN chmod +x mvnw && ./mvnw -q -DskipTests package

# 3) Só o necessário para rodar
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=api /app/target/*.jar app.jar
EXPOSE 8080
# O plano grátis tem 512 MB de memória
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "app.jar"]
