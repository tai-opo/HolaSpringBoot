# --- ETAPA 1: Compilar el proyecto con Maven ---
FROM maven:3.9-eclipse-temurin-11 AS build
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

# --- ETAPA 2: Ejecutar la aplicación ligera ---
FROM eclipse-temurin:11-jre
WORKDIR /app
# Copiamos el jar generado en la etapa anterior automáticamente
COPY --from=build /app/target/hola-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]