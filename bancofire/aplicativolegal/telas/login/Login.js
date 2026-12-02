import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';

import { auth } from '../../firabase';

const colors = {
  background: '#F8F7F1',
  green: '#285C45',
  muted: '#777B70',
  border: '#E4E5DC',
  white: '#FFFFFF',
};

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    if (!email.trim() || !senha) {
      Alert.alert('Falta pouco', 'Informe seu e-mail e sua senha para entrar.');
      return;
    }

    setCarregando(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), senha);
      navigation.replace('Home');
    } catch (error) {
      const mensagem =
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
          ? 'E-mail ou senha incorretos.'
          : error.code === 'auth/invalid-email'
            ? 'Confira o formato do seu e-mail.'
            : 'Não foi possível entrar. Tente novamente.';
      Alert.alert('Não foi possível entrar', mensagem);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandEmoji}>🥑</Text>
          </View>
          <Text style={styles.brandName}>pitada</Text>
        </View>

        <View style={styles.illustration}>
          <Text style={styles.illustrationEmoji}>🥗</Text>
          <Text style={styles.sparkle}>✳</Text>
          <Text style={styles.tomato}>●</Text>
        </View>

        <Text style={styles.eyebrow}>SUA COZINHA, MAIS CRIATIVA</Text>
        <Text style={styles.title}>Receitas gostosas,{"\n"}sem complicação.</Text>
        <Text style={styles.subtitle}>
          Entre na sua conta e descubra o prazer de cozinhar uma receita de cada vez.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="voce@email.com"
            placeholderTextColor="#A1A398"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
          />

          <Text style={[styles.label, styles.passwordLabel]}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Sua senha"
            placeholderTextColor="#A1A398"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            autoCapitalize="none"
            textContentType="password"
            onSubmitEditing={entrar}
          />

          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={entrar}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Entrar na minha conta</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Ainda não tem uma conta? </Text>
          <Pressable onPress={() => navigation.navigate('Cadastro')}>
            <Text style={styles.link}>Cadastre-se</Text>
          </Pressable>
        </View>
        <Text style={styles.footerNote}>Feito com carinho e uma pitada de sal.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 28,
  },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: '#E5EDE2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandEmoji: { fontSize: 20 },
  brandName: {
    color: colors.green,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -1,
    marginLeft: 9,
  },
  illustration: {
    height: 176,
    marginTop: 18,
    marginBottom: 20,
    borderRadius: 28,
    backgroundColor: '#E9EFE4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  illustrationEmoji: { fontSize: 88 },
  sparkle: { position: 'absolute', top: 28, left: 44, color: '#A8B88C', fontSize: 26 },
  tomato: { position: 'absolute', right: 42, bottom: 32, color: '#E28563', fontSize: 20 },
  eyebrow: {
    color: '#82916F',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  title: {
    color: '#26392F',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 9,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
  },
  form: { marginTop: 25 },
  label: { color: '#3B463C', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  passwordLabel: { marginTop: 16 },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.white,
    paddingHorizontal: 15,
    color: '#26392F',
    fontSize: 14,
  },
  button: {
    height: 54,
    borderRadius: 15,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 23,
  },
  pressed: { opacity: 0.84 },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  footerText: { color: colors.muted, fontSize: 13 },
  link: { color: colors.green, fontSize: 13, fontWeight: '800' },
  footerNote: {
    color: '#9A9D91',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 22,
  },
});
