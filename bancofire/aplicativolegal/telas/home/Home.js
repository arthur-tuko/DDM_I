import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';

import { auth, db } from '../../firabase';

const palette = {
  background: '#F8F7F1',
  green: '#285C45',
  dark: '#26392F',
  muted: '#777B70',
  pale: '#E9EFE4',
  white: '#FFFFFF',
  line: '#E8E8DF',
};

const receitas = [
  {
    id: 'bowl-verde',
    nome: 'Bowl verde crocante',
    categoria: 'Leve',
    tempo: '20 min',
    emoji: '🥑',
    cor: '#E5EDE2',
    descricao: 'Um bowl cheio de frescor, textura e sabor para deixar o dia mais leve.',
    ingredientes: ['1 avocado maduro', '1 xícara de quinoa cozida', 'Pepino em rodelas', 'Tomatinhos', 'Limão, azeite e sal'],
    preparo: ['Cozinhe a quinoa e deixe esfriar.', 'Corte o avocado, o pepino e os tomatinhos.', 'Monte tudo em uma tigela e tempere com limão, azeite e sal.'],
  },
  {
    id: 'massa-tomate',
    nome: 'Massa de tomate assado',
    categoria: 'Almoço',
    tempo: '30 min',
    emoji: '🍝',
    cor: '#F6E7D9',
    descricao: 'Tomates assados lentamente viram um molho simples e cheio de sabor.',
    ingredientes: ['250 g de macarrão', '300 g de tomate-cereja', '2 dentes de alho', 'Azeite', 'Manjericão fresco'],
    preparo: ['Asse os tomates e o alho com azeite até ficarem macios.', 'Cozinhe o macarrão conforme a embalagem.', 'Misture a massa ao tomate assado e finalize com manjericão.'],
  },
  {
    id: 'panqueca-banana',
    nome: 'Panqueca de banana',
    categoria: 'Café da manhã',
    tempo: '15 min',
    emoji: '🥞',
    cor: '#F3EBD4',
    descricao: 'Aquele café da manhã quentinho, rápido e naturalmente docinho.',
    ingredientes: ['1 banana madura', '1 ovo', '3 colheres de aveia', 'Canela a gosto', 'Mel ou frutas para servir'],
    preparo: ['Amasse a banana e misture com o ovo, a aveia e a canela.', 'Doure pequenas porções em uma frigideira untada.', 'Sirva com mel ou suas frutas favoritas.'],
  },
  {
    id: 'sopa-abobora',
    nome: 'Sopa cremosa de abóbora',
    categoria: 'Jantar',
    tempo: '35 min',
    emoji: '🍲',
    cor: '#F4E4D6',
    descricao: 'Aconchegante, cremosa e perfeita para uma noite sem pressa.',
    ingredientes: ['500 g de abóbora em cubos', '1/2 cebola', '1 dente de alho', '500 ml de caldo de legumes', 'Azeite e sal'],
    preparo: ['Refogue a cebola e o alho no azeite.', 'Junte a abóbora e o caldo, cozinhando até amaciar.', 'Bata até ficar cremosa e ajuste o sal antes de servir.'],
  },
  {
    id: 'salada-grao',
    nome: 'Salada de grão-de-bico',
    categoria: 'Leve',
    tempo: '18 min',
    emoji: '🥙',
    cor: '#E8ECDD',
    descricao: 'Colorida, nutritiva e ótima para preparar com o que já tem na geladeira.',
    ingredientes: ['1 xícara de grão-de-bico cozido', 'Pepino', 'Tomate', 'Salsinha', 'Limão e azeite'],
    preparo: ['Corte o pepino e o tomate em cubinhos.', 'Misture com o grão-de-bico e a salsinha.', 'Tempere com limão, azeite e uma pitada de sal.'],
  },
  {
    id: 'tostada-ovo',
    nome: 'Tostada com ovo cremoso',
    categoria: 'Café da manhã',
    tempo: '12 min',
    emoji: '🍳',
    cor: '#F3EBD4',
    descricao: 'Uma tostada gostosa e prática para começar o dia com energia.',
    ingredientes: ['2 fatias de pão', '2 ovos', '1 colher de requeijão', 'Cebolinha', 'Sal e pimenta'],
    preparo: ['Toste o pão até ficar dourado.', 'Mexa os ovos em fogo baixo até ficarem cremosos.', 'Finalize com o requeijão e a cebolinha e sirva sobre o pão.'],
  },
  {
    id: 'smoothie-manga',
    nome: 'Smoothie tropical',
    categoria: 'Lanche',
    tempo: '8 min',
    emoji: '🥭',
    cor: '#F5E9CE',
    descricao: 'Manga geladinha e poucos ingredientes para uma pausa refrescante.',
    ingredientes: ['1 manga madura', '1 banana congelada', '1/2 xícara de iogurte', 'Gelo a gosto'],
    preparo: ['Descasque e corte a manga.', 'Bata a manga com a banana, o iogurte e o gelo.', 'Sirva bem gelado.'],
  },
  {
    id: 'brownie-cacau',
    nome: 'Brownie de cacau',
    categoria: 'Sobremesa',
    tempo: '28 min',
    emoji: '🍫',
    cor: '#EEE2D9',
    descricao: 'Quadradinhos intensos de chocolate para adoçar qualquer momento.',
    ingredientes: ['2 ovos', '1/2 xícara de açúcar', '1/3 xícara de cacau', '1/2 xícara de farinha', '80 g de manteiga'],
    preparo: ['Misture os ovos, o açúcar e a manteiga derretida.', 'Incorpore o cacau e a farinha sem bater demais.', 'Asse em forno preaquecido até firmar nas bordas.'],
  },
];

const categorias = ['Todas', 'Café da manhã', 'Almoço', 'Jantar', 'Leve', 'Lanche', 'Sobremesa'];

function ReceitaCard({ receita, onPress, compact = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.recipeCard,
        compact && styles.compactCard,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.recipeArt, { backgroundColor: receita.cor }]}>
        <Text style={styles.recipeEmoji}>{receita.emoji}</Text>
        <View style={styles.timePill}>
          <Text style={styles.timeText}>◷ {receita.tempo}</Text>
        </View>
      </View>
      <View style={styles.recipeInfo}>
        <Text style={styles.categoryLabel}>{receita.categoria.toUpperCase()}</Text>
        <Text style={styles.recipeName} numberOfLines={1}>{receita.nome}</Text>
        <Text style={styles.recipeDescription} numberOfLines={2}>{receita.descricao}</Text>
        <Text style={styles.recipeLink}>Ver receita  →</Text>
      </View>
    </Pressable>
  );
}

function ReceitaDetalhe({ receita, iniciada, aoIniciar, aoVoltar }) {
  return (
    <View style={styles.detailContent}>
      <Pressable onPress={aoVoltar} style={styles.backButton}>
        <Text style={styles.backButtonText}>‹  Voltar às receitas</Text>
      </Pressable>
      <View style={[styles.detailArt, { backgroundColor: receita.cor }]}>
        <Text style={styles.detailEmoji}>{receita.emoji}</Text>
        <View style={styles.detailBadge}>
          <Text style={styles.detailBadgeText}>{receita.categoria}  ·  {receita.tempo}</Text>
        </View>
      </View>
      <Text style={styles.detailTitle}>{receita.nome}</Text>
      <Text style={styles.detailDescription}>{receita.descricao}</Text>
      <View style={styles.detailSection}>
        <Text style={styles.sectionTitle}>O que você vai precisar</Text>
        {receita.ingredientes.map((ingrediente) => (
          <View key={ingrediente} style={styles.listRow}>
            <Text style={styles.listDot}>•</Text>
            <Text style={styles.listText}>{ingrediente}</Text>
          </View>
        ))}
      </View>
      <View style={styles.detailSection}>
        <Text style={styles.sectionTitle}>Modo de preparo</Text>
        {receita.preparo.map((etapa, index) => (
          <View key={etapa} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{etapa}</Text>
          </View>
        ))}
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.startButton,
          iniciada && styles.startedButton,
          pressed && styles.cardPressed,
        ]}
        onPress={aoIniciar}
        disabled={iniciada}
      >
        <Text style={styles.startButtonText}>
          {iniciada ? '✓  Já está nas receitas iniciadas' : '＋  Salvar em receitas iniciadas'}
        </Text>
      </Pressable>
      <Text style={styles.detailFootnote}>Salve para encontrar esta receita quando quiser cozinhar.</Text>
    </View>
  );
}

function NavegacaoInferior({ aba, selecionar }) {
  const itens = [
    { id: 'inicio', icone: '⌂', rotulo: 'Início' },
    { id: 'receitas', icone: '▦', rotulo: 'Receitas' },
    { id: 'iniciadas', icone: '♡', rotulo: 'Iniciadas' },
  ];

  return (
    <View style={styles.bottomBar}>
      {itens.map((item) => {
        const ativo = aba === item.id;
        return (
          <Pressable
            key={item.id}
            style={styles.navItem}
            onPress={() => selecionar(item.id)}
          >
            <Text style={[styles.navIcon, ativo && styles.navIconActive]}>{item.icone}</Text>
            <Text style={[styles.navLabel, ativo && styles.navLabelActive]}>{item.rotulo}</Text>
            {ativo && <View style={styles.navDot} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Home({ navigation }) {
  const [aba, setAba] = useState('inicio');
  const [categoria, setCategoria] = useState('Todas');
  const [busca, setBusca] = useState('');
  const [receitaSelecionada, setReceitaSelecionada] = useState(null);
  const [iniciadas, setIniciadas] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState(false);

  const usuario = auth.currentUser;
  const primeiroNome = usuario?.displayName?.split(' ')[0] || usuario?.email?.split('@')[0] || 'cozinheiro';

  const receitasFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    return receitas.filter((receita) => {
      const combinaCategoria = categoria === 'Todas' || receita.categoria === categoria;
      const combinaBusca =
        !termo ||
        receita.nome.toLocaleLowerCase('pt-BR').includes(termo) ||
        receita.categoria.toLocaleLowerCase('pt-BR').includes(termo);
      return combinaCategoria && combinaBusca;
    });
  }, [busca, categoria]);

  const carregarIniciadas = useCallback(async () => {
    if (!usuario) {
      setIniciadas([]);
      return;
    }

    setCarregando(true);
    setErroCarregamento(false);
    try {
      const consulta = query(
        collection(db, 'receitasIniciadas'),
        where('usuarioId', '==', usuario.uid),
      );
      const resultado = await getDocs(consulta);
      setIniciadas(resultado.docs.map((registro) => registro.data()));
    } catch {
      setErroCarregamento(true);
      Alert.alert(
        'Não foi possível carregar',
        'Confira sua conexão e tente atualizar suas receitas iniciadas.',
      );
    } finally {
      setCarregando(false);
    }
  }, [usuario]);

  useEffect(() => {
    if (aba === 'iniciadas') {
      carregarIniciadas();
    }
  }, [aba, carregarIniciadas]);

  async function iniciarReceita(receita) {
    if (!usuario) {
      Alert.alert('Entre na sua conta', 'Faça login para salvar suas receitas.');
      return;
    }

    try {
      const registro = {
        usuarioId: usuario.uid,
        receitaId: receita.id,
        nome: receita.nome,
        categoria: receita.categoria,
        tempo: receita.tempo,
        emoji: receita.emoji,
        cor: receita.cor,
        descricao: receita.descricao,
        ingredientes: receita.ingredientes,
        preparo: receita.preparo,
        iniciadaEm: new Date().toISOString(),
      };
      await setDoc(
        doc(db, 'receitasIniciadas', `${usuario.uid}_${receita.id}`),
        registro,
      );
      setIniciadas((atuais) => [
        registro,
        ...atuais.filter((item) => item.receitaId !== receita.id),
      ]);
      Alert.alert('Receita salva!', 'Você encontra esta receita na aba Iniciadas.');
    } catch {
      Alert.alert(
        'Não foi possível salvar',
        'Confira sua conexão e tente novamente.',
      );
    }
  }

  async function concluirReceita(receita) {
    if (!usuario) return;
    try {
      await deleteDoc(doc(db, 'receitasIniciadas', `${usuario.uid}_${receita.receitaId}`));
      setIniciadas((atuais) => atuais.filter((item) => item.receitaId !== receita.receitaId));
    } catch {
      Alert.alert(
        'Não foi possível remover',
        'Tente novamente para atualizar sua lista.',
      );
    }
  }

  async function sair() {
    try {
      await signOut(auth);
      navigation.replace('Login');
    } catch {
      Alert.alert('Não foi possível sair', 'Tente novamente.');
    }
  }

  function abrirReceita(receita) {
    setReceitaSelecionada(receita);
  }

  function mudarAba(novaAba) {
    setReceitaSelecionada(null);
    setAba(novaAba);
  }

  function renderInicio() {
    return (
      <>
        <View style={styles.topHeader}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}><Text style={styles.brandEmoji}>🥑</Text></View>
            <Text style={styles.brandName}>pitada</Text>
          </View>
          <Pressable onPress={sair} style={styles.profileButton}>
            <Text style={styles.profileInitial}>{primeiroNome.charAt(0).toUpperCase()}</Text>
          </Pressable>
        </View>
        <Text style={styles.greeting}>Oi, {primeiroNome} 👋</Text>
        <Text style={styles.welcomeText}>O que vamos cozinhar hoje?</Text>

        <View style={styles.hero}>
          <View style={styles.heroTextBlock}>
            <Text style={styles.heroEyebrow}>INSPIRAÇÃO DO DIA</Text>
            <Text style={styles.heroTitle}>Um prato leve{'\n'}muda o dia.</Text>
            <Text style={styles.heroSubtitle}>Ideias simples, ingredientes de verdade.</Text>
            <Pressable
              style={styles.heroButton}
              onPress={() => abrirReceita(receitas[0])}
            >
              <Text style={styles.heroButtonText}>Descobrir receita  →</Text>
            </Pressable>
          </View>
          <View style={styles.heroFood}>
            <Text style={styles.heroEmoji}>🥑</Text>
            <Text style={styles.heroFoodAccent}>🥬</Text>
          </View>
          <Text style={styles.heroSparkle}>✳</Text>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Feitas para hoje</Text>
            <Text style={styles.sectionSubtitle}>Fáceis de preparar, boas de compartilhar</Text>
          </View>
          <Pressable onPress={() => mudarAba('receitas')}>
            <Text style={styles.seeAll}>Ver todas  →</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalRecipes}
        >
          {receitas.slice(0, 4).map((receita) => (
            <ReceitaCard
              key={receita.id}
              receita={receita}
              compact
              onPress={() => abrirReceita(receita)}
            />
          ))}
        </ScrollView>

        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>🌿</Text>
          <View style={styles.tipTextBlock}>
            <Text style={styles.tipTitle}>Uma dica de cada vez</Text>
            <Text style={styles.tipText}>
              Escolha uma receita, separe os ingredientes e aproveite o processo.
            </Text>
          </View>
        </View>
      </>
    );
  }

  function renderReceitas() {
    return (
      <>
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.pageEyebrow}>ENCONTRE SUA PRÓXIMA</Text>
            <Text style={styles.pageTitle}>Receita favorita</Text>
          </View>
          <Pressable onPress={sair} style={styles.profileButton}>
            <Text style={styles.profileInitial}>{primeiroNome.charAt(0).toUpperCase()}</Text>
          </Pressable>
        </View>
        <Text style={styles.pageSubtitle}>Comida gostosa começa com boas ideias.</Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={busca}
            onChangeText={setBusca}
            placeholder="Buscar uma receita..."
            placeholderTextColor="#A1A398"
            style={styles.searchInput}
            returnKeyType="search"
          />
          {busca.length > 0 && (
            <Pressable onPress={() => setBusca('')}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categorias.map((item) => {
            const ativo = categoria === item;
            return (
              <Pressable
                key={item}
                style={[styles.categoryChip, ativo && styles.categoryChipActive]}
                onPress={() => setCategoria(item)}
              >
                <Text style={[styles.categoryChipText, ativo && styles.categoryChipTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.resultCount}>
          {receitasFiltradas.length} {receitasFiltradas.length === 1 ? 'receita encontrada' : 'receitas para experimentar'}
        </Text>
        {receitasFiltradas.length > 0 ? (
          <View style={styles.recipeList}>
            {receitasFiltradas.map((receita) => (
              <ReceitaCard
                key={receita.id}
                receita={receita}
                onPress={() => abrirReceita(receita)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptySearch}>
            <Text style={styles.emptyEmoji}>🍋</Text>
            <Text style={styles.emptyTitle}>Nada por aqui ainda</Text>
            <Text style={styles.emptyText}>Tente outro nome ou escolha uma categoria diferente.</Text>
          </View>
        )}
      </>
    );
  }

  function renderIniciadas() {
    return (
      <>
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.pageEyebrow}>SEU CADERNO DE COZINHA</Text>
            <Text style={styles.pageTitle}>Receitas iniciadas</Text>
          </View>
          <Pressable onPress={carregarIniciadas} style={styles.refreshButton}>
            <Text style={styles.refreshText}>↻</Text>
          </Pressable>
        </View>
        <Text style={styles.pageSubtitle}>As delícias que você guardou para fazer.</Text>
        {carregando ? (
          <View style={styles.stateMessage}>
            <ActivityIndicator color={palette.green} size="large" />
            <Text style={styles.stateText}>Buscando suas receitas...</Text>
          </View>
        ) : erroCarregamento ? (
          <View style={styles.stateMessage}>
            <Text style={styles.emptyEmoji}>📡</Text>
            <Text style={styles.emptyTitle}>Não conseguimos atualizar</Text>
            <Text style={styles.emptyText}>Confira sua conexão e tente novamente.</Text>
            <Pressable style={styles.retryButton} onPress={carregarIniciadas}>
              <Text style={styles.retryText}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : iniciadas.length > 0 ? (
          <View style={styles.recipeList}>
            <Text style={styles.resultCount}>
              {iniciadas.length} {iniciadas.length === 1 ? 'receita guardada' : 'receitas guardadas'}
            </Text>
            {iniciadas.map((receita) => (
              <View key={receita.receitaId} style={styles.startedCard}>
                <ReceitaCard
                  receita={receita}
                  onPress={() => abrirReceita(receita)}
                />
                <Pressable
                  onPress={() => concluirReceita(receita)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>Marcar como concluída</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIllustration}>
              <Text style={styles.emptyEmoji}>📖</Text>
              <Text style={styles.emptyFood}>🍓</Text>
            </View>
            <Text style={styles.emptyTitle}>Seu caderno está esperando</Text>
            <Text style={styles.emptyText}>
              Explore as receitas e salve as que você quer preparar. Elas vão aparecer aqui.
            </Text>
            <Pressable
              style={styles.exploreButton}
              onPress={() => mudarAba('receitas')}
            >
              <Text style={styles.exploreButtonText}>Explorar receitas  →</Text>
            </Pressable>
          </View>
        )}
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.background} />
      <View style={styles.screen}>
        <ScrollView
          key={aba}
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {receitaSelecionada ? (
            <ReceitaDetalhe
              receita={receitaSelecionada}
              iniciada={iniciadas.some((item) => item.receitaId === receitaSelecionada.id)}
              aoIniciar={() => iniciarReceita(receitaSelecionada)}
              aoVoltar={() => setReceitaSelecionada(null)}
            />
          ) : aba === 'inicio' ? (
            renderInicio()
          ) : aba === 'receitas' ? (
            renderReceitas()
          ) : (
            renderIniciadas()
          )}
        </ScrollView>
        <NavegacaoInferior aba={aba} selecionar={mudarAba} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.background },
  screen: { flex: 1, width: '100%', maxWidth: 700, alignSelf: 'center' },
  content: { flex: 1 },
  contentInner: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 28 },
  topHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 19,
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
  brandName: { color: palette.green, fontSize: 23, fontWeight: '800', letterSpacing: -1, marginLeft: 9 },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 15,
    backgroundColor: '#E7EBDF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: { color: palette.green, fontSize: 16, fontWeight: '800' },
  greeting: { color: palette.dark, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  welcomeText: { color: palette.muted, fontSize: 14, marginTop: 5, marginBottom: 20 },
  hero: {
    minHeight: 215,
    borderRadius: 25,
    backgroundColor: '#E7EDE1',
    padding: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 27,
  },
  heroTextBlock: { flex: 1, zIndex: 1 },
  heroEyebrow: { color: '#75886B', fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  heroTitle: { color: palette.dark, fontSize: 26, fontWeight: '800', lineHeight: 31, marginTop: 8, letterSpacing: -0.5 },
  heroSubtitle: { color: '#6E786C', fontSize: 11, lineHeight: 16, maxWidth: 200, marginTop: 7 },
  heroButton: {
    alignSelf: 'flex-start',
    backgroundColor: palette.green,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 14,
  },
  heroButtonText: { color: palette.white, fontSize: 11, fontWeight: '700' },
  heroFood: { width: 112, alignItems: 'center', justifyContent: 'center', marginLeft: -9 },
  heroEmoji: { fontSize: 94 },
  heroFoodAccent: { position: 'absolute', right: -2, bottom: 1, fontSize: 34 },
  heroSparkle: { position: 'absolute', top: 16, right: 20, color: '#A7B38F', fontSize: 25 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: palette.dark, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  sectionSubtitle: { color: palette.muted, fontSize: 11, marginTop: 4 },
  seeAll: { color: palette.green, fontSize: 11, fontWeight: '800' },
  horizontalRecipes: { paddingBottom: 5, paddingRight: 20 },
  recipeCard: {
    backgroundColor: palette.white,
    borderRadius: 19,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0F0E9',
  },
  compactCard: { width: 208, marginRight: 12, marginBottom: 5 },
  cardPressed: { opacity: 0.83 },
  recipeArt: { height: 135, alignItems: 'center', justifyContent: 'center' },
  recipeEmoji: { fontSize: 62 },
  timePill: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  timeText: { color: '#47554A', fontSize: 10, fontWeight: '700' },
  recipeInfo: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14 },
  categoryLabel: { color: '#879579', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  recipeName: { color: palette.dark, fontSize: 15, fontWeight: '800', marginTop: 5 },
  recipeDescription: { color: palette.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  recipeLink: { color: palette.green, fontSize: 11, fontWeight: '800', marginTop: 9 },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1EEE2',
    borderRadius: 18,
    padding: 15,
    marginTop: 19,
  },
  tipEmoji: { fontSize: 29, marginRight: 12 },
  tipTextBlock: { flex: 1 },
  tipTitle: { color: palette.dark, fontSize: 12, fontWeight: '800' },
  tipText: { color: palette.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  pageEyebrow: { color: '#82916F', fontSize: 9, fontWeight: '800', letterSpacing: 1.4, marginBottom: 4 },
  pageTitle: { color: palette.dark, fontSize: 24, lineHeight: 29, fontWeight: '800', letterSpacing: -0.5 },
  pageSubtitle: { color: palette.muted, fontSize: 13, lineHeight: 19, marginTop: -10, marginBottom: 19 },
  searchBox: {
    height: 49,
    borderRadius: 14,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 15,
  },
  searchIcon: { color: '#88917F', fontSize: 24, marginRight: 8 },
  searchInput: { flex: 1, color: palette.dark, fontSize: 13, paddingVertical: 0 },
  clearSearch: { color: palette.muted, fontSize: 22, paddingHorizontal: 4 },
  categoryList: { paddingBottom: 13, paddingRight: 15 },
  categoryChip: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E1E3D9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: 'transparent',
  },
  categoryChipActive: { backgroundColor: palette.green, borderColor: palette.green },
  categoryChipText: { color: '#697267', fontSize: 11, fontWeight: '600' },
  categoryChipTextActive: { color: palette.white },
  resultCount: { color: palette.muted, fontSize: 11, marginBottom: 12 },
  recipeList: { paddingBottom: 5 },
  emptySearch: { alignItems: 'center', paddingHorizontal: 28, paddingVertical: 55 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { color: palette.dark, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  emptyText: { color: palette.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 7 },
  refreshButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: palette.pale, alignItems: 'center', justifyContent: 'center' },
  refreshText: { color: palette.green, fontSize: 23 },
  stateMessage: { alignItems: 'center', paddingVertical: 55 },
  stateText: { color: palette.muted, fontSize: 12, marginTop: 12 },
  retryButton: { marginTop: 18, backgroundColor: palette.green, borderRadius: 12, paddingHorizontal: 17, paddingVertical: 11 },
  retryText: { color: palette.white, fontSize: 12, fontWeight: '700' },
  startedCard: { marginBottom: 2 },
  removeButton: { alignSelf: 'flex-end', paddingVertical: 9, paddingHorizontal: 4, marginTop: -9, marginBottom: 12 },
  removeButtonText: { color: '#78846E', fontSize: 11, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 26, paddingBottom: 35 },
  emptyIllustration: {
    width: 165,
    height: 150,
    backgroundColor: '#E9EFE4',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  emptyFood: { position: 'absolute', right: 19, bottom: 17, fontSize: 29 },
  exploreButton: { backgroundColor: palette.green, borderRadius: 14, paddingHorizontal: 17, paddingVertical: 13, marginTop: 20 },
  exploreButtonText: { color: palette.white, fontSize: 12, fontWeight: '700' },
  bottomBar: {
    minHeight: 68,
    backgroundColor: palette.white,
    borderTopWidth: 1,
    borderTopColor: '#ECEDE6',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 4,
  },
  navItem: { flex: 1, height: 62, alignItems: 'center', justifyContent: 'center' },
  navIcon: { color: '#9A9F92', fontSize: 21, height: 25 },
  navIconActive: { color: palette.green },
  navLabel: { color: '#92968B', fontSize: 10, fontWeight: '600', marginTop: 1 },
  navLabelActive: { color: palette.green, fontWeight: '800' },
  navDot: { position: 'absolute', bottom: 1, width: 4, height: 4, borderRadius: 2, backgroundColor: palette.green },
  detailContent: { paddingBottom: 30 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 7, marginBottom: 10 },
  backButtonText: { color: palette.green, fontSize: 13, fontWeight: '700' },
  detailArt: { height: 225, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginBottom: 21 },
  detailEmoji: { fontSize: 112 },
  detailBadge: { position: 'absolute', bottom: 14, left: 14, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 12, paddingHorizontal: 11, paddingVertical: 7 },
  detailBadgeText: { color: '#48564A', fontSize: 11, fontWeight: '700' },
  detailTitle: { color: palette.dark, fontSize: 27, lineHeight: 33, fontWeight: '800', letterSpacing: -0.5 },
  detailDescription: { color: palette.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  detailSection: { marginTop: 23 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 10 },
  listDot: { color: '#9BA889', fontSize: 18, lineHeight: 19, marginRight: 10 },
  listText: { flex: 1, color: '#545E53', fontSize: 13, lineHeight: 19 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 13 },
  stepNumber: { width: 25, height: 25, borderRadius: 9, backgroundColor: palette.pale, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  stepNumberText: { color: palette.green, fontSize: 11, fontWeight: '800' },
  stepText: { flex: 1, color: '#545E53', fontSize: 13, lineHeight: 20, paddingTop: 2 },
  startButton: { minHeight: 50, borderRadius: 15, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center', marginTop: 25, paddingHorizontal: 14 },
  startedButton: { backgroundColor: '#82957B' },
  startButtonText: { color: palette.white, fontSize: 13, fontWeight: '700' },
  detailFootnote: { color: '#969A8F', fontSize: 10, textAlign: 'center', marginTop: 10 },
});
