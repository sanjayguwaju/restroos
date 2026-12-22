# Stage 1: Build the Spring Boot JAR using Maven + JDK 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Cache Maven dependencies first
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build application JAR
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Production runtime with non-root user
FROM eclipse-temurin:21-jre
WORKDIR /app

# Create non-root user and upload directory
RUN groupadd -r restroos && useradd -r -g restroos restroos \
    && mkdir -p /app/uploads \
    && chown -R restroos:restroos /app

COPY --from=build --chown=restroos:restroos /app/target/*.jar app.jar

USER restroos
EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
