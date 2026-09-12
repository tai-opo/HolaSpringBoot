# Usamos una imagen de Java 11 ligera
FROM eclipse-temurin:11-jre

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiamos el JAR que acabamos de compilar en el paso 1
COPY target/hola-0.0.1-SNAPSHOT.jar app.jar

# Exponemos el puerto 8080 que usa Spring Boot por defecto
EXPOSE 8080

# Comando para ejecutar la aplicación
ENTRYPOINT ["java", "-jar", "app.jar"]