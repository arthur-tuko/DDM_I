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
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

import { auth, db } from '../../firabase';

const colors = {
  background: '#F8F7F1',
  green: '#285C45',
  muted: '#777B70',
  border: '#E4E5DC',
  white: '#FFFFFF',
};

export default function Cadastro({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function cadastrar() {
    if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) {
      Alert.alert('Falta pouco', 'Preencha todos os campos para continuar.');
      return;
    }
    if (senha !== confirmarSenha) {
      Alert.alert('Confira sua senha', 'As senhas digitadas não são iguais.');
      return;
    }

    setCarregando(true);
    try {
      const resultado = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        senha,
      );
      await updateProfile(resultado.user, { displayName: nome.trim() });
      await setDoc(doc(db, 'usuarios', resultado.user.uid), {
        nome: nome.trim(),
        email: email.trim(),
      });
      navigation.replace('Home');
    } catch (error) {
      const mensagem =
        error.code === 'auth/email-already-in-use'
          ? 'Este e-mail já está cadastrado.'
          : error.code === 'auth/invalid-email'
            ? 'Confira o formato do seu e-mail.'
            : error.code === 'auth/weak-password'
              ? 'Sua senha precisa ter pelo menos 6 caracteres.'
              : 'Não foi possível concluir o cadastro. Tente novamente.';
      Alert.alert('Não foi possível cadastrar', mensagem);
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
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>‹  Voltar</Text>
        </Pressable>

        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandEmoji}>🥑</Text>
          </View>
          <Text style={styles.brandName}>pitada</Text>
        </View>

        <View style={styles.intro}>
          <Text style={styles.illustration}>🍋</Text>
          <Text style={styles.eyebrow}>BOM TER VOCÊ AQUI</Text>
          <Text style={styles.title}>Vamos pôr a mão{"\n"}na massa?</Text>
          <Text style={styles.subtitle}>
            Crie sua conta e guarde as receitas que quer experimentar.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Seu nome</Text>
          <TextInput
            style={styles.input}
            placeholder="Como podemos te chamar?"
            placeholderTextColor="#A1A398"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
          />

          <Text style={[styles.label, styles.spacedLabel]}>E-mail</Text>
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

          <Text style={[styles.label, styles.spacedLabel]}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Pelo menos 6 caracteres"
            placeholderTextColor="#A1A398"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
          />

          <Text style={[styles.label, styles.spacedLabel]}>Confirmar senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha novamente"
            placeholderTextColor="#A1A398"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
            onSubmitEditing={cadastrar}
          />

          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={cadastrar}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Criar minha conta</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Já tem uma conta? </Text>
          <Pressable onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Entrar</Text>
          </Pressable>
        </View>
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
    paddingTop: 16,
    paddingBottom: 28,
  },
  back: { alignSelf: 'flex-start', paddingVertical: 6, marginBottom: 14 },
  backText: { color: colors.green, fontWeight: '700', fontSize: 14 },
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
  intro: { marginTop: 21 },
  illustration: { fontSize: 45, marginBottom: 15 },
  eyebrow: { color: '#82916F', fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: {
    color: '#26392F',
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 8,
  },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8 },
  form: { marginTop: 23 },
  label: { color: '#3B463C', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  spacedLabel: { marginTop: 13 },
  input: {
    height: 49,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.white,
    paddingHorizontal: 15,
    color: '#26392F',
    fontSize: 14,
  },
  button: {
    height: 53,
    borderRadius: 15,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 21,
  },
  pressed: { opacity: 0.84 },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  footerText: { color: colors.muted, fontSize: 13 },
  link: { color: colors.green, fontSize: 13, fontWeight: '800' },
});
