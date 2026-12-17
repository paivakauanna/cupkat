FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
# 1º só o pom: as dependências baixadas ficam guardadas em cache pelo Docker
# e não são baixadas de novo enquanto o pom.xml não mudar
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -q dependency:go-offline
# 2º o código: só esta parte roda de novo quando você muda um arquivo .java
COPY src src
RUN ./mvnw -q -DskipTests package

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
