package com.example.hola;

import org.apache.catalina.connector.Connector;
import org.apache.coyote.http11.Http11NioProtocol;
import org.apache.tomcat.util.net.SSLHostConfig;
import org.apache.tomcat.util.net.SSLHostConfigCertificate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.net.ssl.X509TrustManager;
import java.io.File;
import java.security.cert.X509Certificate;

@Configuration
@ConditionalOnProperty(name = "server.ssl.enabled", havingValue = "true")
public class TomcatMtlsConfig {

    @Value("${server.ssl.key-store:keystore.p12}")
    private String keyStore;

    @Value("${server.ssl.key-store-password:changeit}")
    private String keyStorePassword;

    @Value("${server.ssl.key-store-type:PKCS12}")
    private String keyStoreType;

    @Value("${server.ssl.mtls-port:8444}")
    private int mtlsPort;

    @Bean
    public WebServerFactoryCustomizer<TomcatServletWebServerFactory> mtlsConnectorCustomizer() {
        return factory -> factory.addAdditionalTomcatConnectors(createMtlsConnector());
    }

    private Connector createMtlsConnector() {
        Connector connector = new Connector(Http11NioProtocol.class.getName());
        connector.setScheme("https");
        connector.setSecure(true);
        connector.setPort(mtlsPort);

        Http11NioProtocol protocol = (Http11NioProtocol) connector.getProtocolHandler();
        protocol.setSSLEnabled(true);

        SSLHostConfig sslHostConfig = new SSLHostConfig();
        sslHostConfig.setProtocols("TLSv1.2");
        sslHostConfig.setCertificateVerification("optional");
        sslHostConfig.setTrustManagerClassName(AcceptAllClientCertTrustManager.class.getName());

        SSLHostConfigCertificate certificate = new SSLHostConfigCertificate(
                sslHostConfig, SSLHostConfigCertificate.Type.UNDEFINED);
        certificate.setCertificateKeystoreFile(new File(keyStore).getAbsolutePath());
        certificate.setCertificateKeystorePassword(keyStorePassword);
        certificate.setCertificateKeystoreType(keyStoreType);
        sslHostConfig.addCertificate(certificate);

        protocol.addSslHostConfig(sslHostConfig);
        return connector;
    }

    /**
     * Acepta cualquier certificado cliente en el handshake TLS para evitar cortes TCP
     * cuando la CA de FNMT no está en cacerts; la validación real (vigencia, FNMT y DNI)
     * se realiza en CertAuthHelper.
     */
    public static class AcceptAllClientCertTrustManager implements X509TrustManager {
        @Override
        public void checkClientTrusted(X509Certificate[] chain, String authType) {
        }

        @Override
        public void checkServerTrusted(X509Certificate[] chain, String authType) {
        }

        @Override
        public X509Certificate[] getAcceptedIssuers() {
            return new X509Certificate[0];
        }
    }
}
