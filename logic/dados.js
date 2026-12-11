export const artigos = {
  "fragment_000": {
    title: "Introdução",
    date: "25-04-2026",
    category: "int",
    content: `
Pesquisador independente em segurança ofensiva, com interesse em engenharia reversa, análise de binários e ataques web. 
Atualmente desenvolvendo estudos e projetos pessoais voltados à compreensão de vulnerabilidades de erro numéricos, como integer overflow e underflow, truncation e funcionamento interno de aplicações em baixo nível.
<br>Nesse espaço irei usar para postar conteúdos mais completos que ficaria extenso para o <a href="https://instagram.com/ewerton.rev">instagram</a>.
A seguir encontra-se os links para meus perfis nas plataformas <a href="https://tryhackme.com/p/proxyy">TryHackMe</a> e <a href="https://profile.hackthebox.com/profile/019d3531-ede3-72db-a467-32242c01683c">Hack The Box</a>.
<style>
    a {text-decoration: underline}
</style>
    `,
  },
  "fragment_002": {
    title: "XOR por baixo dos panos: o que o debugger revela",
    date: "27-04-2026",
    category: "rev",
    content: `
Ofuscação XOR

1: Introdução
2: A Ofuscação
3: Observando no Assembly
4: O Valor Invisível
5: Onde ele aparece de verdade
6: O que isso realmente significa
7: Final


--[ 1.0 Introdução

XOR (exclusive OR) é uma operação bit a bit entre dois operandos.
O resultado é 1 quando os bits são diferentes e 0 quando são iguais:

0 ^ 0 = 0  
0 ^ 1 = 1  
1 ^ 0 = 1  
1 ^ 1 = 0  


Simples. Direto. Sem firula.

Mas tem uma propriedade que torna isso interessante:

A ^ B ^ B = A


Ou seja, aplicar XOR duas vezes com a mesma chave cancela o efeito.
Isso transforma o XOR em uma operação reversível.

--[ 2.0 A Ofuscação

A ofuscação com XOR é uma técnica leve, rápida e amplamente usada para esconder dados em binários.

Nada de criptografia pesada. Aqui o objetivo não é proteger — é disfarçar.

Malwares usam isso pra:

esconder strings
embaralhar payloads
evitar detecção trivial por assinatura

O funcionamento é direto: você pega um dado e aplica XOR com uma chave.

Essa chave pode ser:

um único byte (single-byte key)
uma sequência de bytes (multi-byte key)

Um caso clássico é o XOR com 0xFF:

X ^ 0xFF


Isso inverte todos os bits do valor — um “NOT disfarçado”.

Importante: XOR não altera significativamente a entropia do dado.
Ou seja, o conteúdo continua parecendo “normal” o suficiente pra não levantar suspeita em mecanismos simples de detecção.

No fim, isso não é criptografia forte.
É só uma camada barata de confusão.

E funciona — contra análise superficial.

--[ 3.0 Observando no Assembly

Agora sai da teoria e entra no que interessa: execução. Mas antes de olhar o Assembly, vamos ver o código original:

#include <stdio.h>

int main(){

  char data = 'A';
  char key = 0x30;

  char enc = data ^ key;
  char dec = enc ^ key;

  printf("Origial: %c\\n", data);
  printf("Encoded: %c\\n", enc);
  printf("Decoded: %c\\n", dec);

  return 0;

}

Após compilar vira algo assim:

...
mov BYTE PTR [rbp-0x1], 0x41   ; 'A'
mov BYTE PTR [rbp-0x2], 0x30   ; chave

movzx eax, BYTE PTR [rbp-0x1]
xor al, BYTE PTR [rbp-0x2]

mov BYTE PTR [rbp-0x3], al

movzx eax, BYTE PTR [rbp-0x3]
xor al, BYTE PTR [rbp-0x2]

mov BYTE PTR [rbp-0x4], al
...

À primeira vista, nada demais.

Mas tem um detalhe curioso:
o valor intermediário não aparece em lugar nenhum.

Você vê 0x41.
Você vê 0x30.
Mas o resultado do XOR… não está lá.

--[ 4.0 O Valor Invisível

Se você fizer a conta:

0x41 ^ 0x30 = 0x71


Esse é o valor que passa pelo registrador.

Mas ele não está no código.
Não está como constante.
Não está salvo em nenhum lugar explícito.

Ele só existe durante a execução.

O disassembly mostra instruções — não resultados.

Então, se você só lê o código, você nunca vê esse valor.

--[ 5.0 Onde ele aparece de verdade

É aqui que o debugger muda o jogo.

Você pausa antes do XOR:

AL = 0x41


Executa uma instrução.

E o valor muda:

AL = 0x71


Simples assim.

O valor não foi “descoberto”.
Ele foi produzido naquele exato momento.

Logo depois, o processo se repete:

0x71 ^ 0x30 = 0x41


E o valor original volta.

Sem mistério. Sem segredo.

--[ 6.0 O que isso realmente significa

Esse padrão aparece o tempo todo:

strings “codificadas” em malware
payloads levemente ofuscados
loaders simples

E quase sempre segue a mesma lógica:

aplica XOR pra esconder
aplica XOR de novo pra recuperar

Se você reconhece isso, você quebra na hora.

--[ 7.0 Fechamento

XOR não protege nada de verdade.

Ele só aposta que você não vai olhar de perto.

Mas no momento que você abre um debugger e acompanha os registradores, a ilusão acaba.

O dado nunca deixou de estar ali.
Só estava esperando você observar no momento certo.
    `
  },
  "fragment_003": {
    title: "Aquisição de Dump de Memória em Linux",
    date: "03-05-2026",
    category: "artf",
    content: `
O Acquire Volatile Memory for Linux (AVML) é uma ferramenta de aquisição de memória volátil em espaço de usuário (userland) para a arquitetura X86_64, escrita em Rust e projetada para ser implantada como um binário estático.

O AVML pode ser utilizado para adquirir memória sem o conhecimento prévio da distribuição do sistema operacional ou do kernel do alvo. Não é necessária compilação na máquina de destino ou qualquer tipo de fingerprinting. Suas fontes de memória são:

/dev/crash

/proc/kcore

/dev/mem

Se a fonte de memória não for especificada na linha de comando, o AVML percorrerá as fontes disponíveis até encontrar uma funcional.

Esta ferramenta é extremamente prática, pois é distribuída como um binário único, sem dependências e sem a necessidade de criação de objetos de kernel (módulos). Basta executar o binário, especificar o caminho de saída e você terá a imagem da memória.

Primeiro, precisamos tornar este binário executável; para isso, execute:

chmod +x avml

Ao executar o binário sem fornecer um nome de arquivoo com a extensão desejada obtém-se o seguinte:

error: the following required arguments were not provided:
  <FILENAME>

Usage: avml FILENAME

For more information, try '--help'.

O arquivo pode ser salvo localmente em qualquer diretório ou em locais remotos, como compartilhamentos de arquivos de rede, etc. Essa funcionalidade é muito útil, pois permite que os analistas realizem a aquisição e gravem os dados diretamente em um compartilhamento remoto, evitando alterações desnecessárias no servidor comprometido.

Vamos ver o AVML em ação:

./avml Linux_Acquisition.raw

Executando este comando, que criará uma imagem de memória chamada "Linux_Acquisition.raw" no mesmo diretório. O prompt é liberado após breve momemto; você não receberá nenhuma mensagem de confirmação indicando que o AVML concluiu o trabalho.

Quando a execução terminar, vamos listar o conteúdo do diretório para verificar se o dump da memória foi realizado ou não.

ls -la                          
total 2098508
drwxr-xr-x  2 proxyy proxyy       4096 mai  3 15:00 .
drwx------ 16 proxyy proxyy       4096 mai  3 14:51 ..
-rwxrwxr-x  1 proxyy proxyy    1835776 mai  3 14:50 avml
-rw-------  1 root   root   2147016767 mai  3 15:00 Linux_Acquisition.raw

Aqui podemos ver o nome do arquivo junto com seu tamanho. A memória RAM do sistema Linux de onde ele foi adquirido era de 2,1 GB.

Após a aquisição da memória em sistemas Windows ou Linux, os analistas podem analisá-la utilizando ferramentas como o Redline ou o Volatility. 

Realizar a aquisição de memória é algo importante, simples e de enorme valor forense; por isso, todo analista deve saber como executá-la.

 `
  },
  "fragment_004":{
    title: "CALL REG & JMP ESP: Os Trampolins Clássicos da Exploração de Binários",
    date: "13-05-2026",
    category: "pwn",
    content: `
    
<h2>CALL REG e JMP ESP </h2>

Em exploração de binários, nem sempre o objetivo é simplesmente “jogar o shellcode na memória e sobrescrever o EIP”. Em muitos cenários, o verdadeiro desafio é encontrar uma forma confiável de redirecionar o fluxo de execução para uma região controlada. É aí que entram técnicas clássicas como CALL REG e JMP ESP.

Apesar de antigas e amplamente documentadas, essas técnicas continuam relevantes por um motivo simples: elas ensinam a lógica fundamental por trás do controle de fluxo em exploits. Antes de ROP chains gigantescas, JOP sofisticado ou bypasses modernos de mitigação, existia a necessidade básica de transformar um registrador ou um ponteiro de pilha em um trampolim de execução.

Tudo que aponta para uma região controlada pelo atacante pode, potencialmente, virar um trampolim.

<br>
<h3>CALL REG </h3>

A técnica conhecida como CALL REG consiste em utilizar instruções do tipo:

CALL EAX
CALL ECX
CALL EDX

Em Assembly, a instrução CALL normalmente transfere a execução para um endereço fixo ou para uma função específica. Porém, quando ela recebe um registrador como operando, o processador desvia a execução para o endereço contido naquele registrador.

Exemplo:

CALL EAX

Se EAX = 0x41414141, o fluxo tentará executar o código presente nesse endereço.

Parece trivial, mas isso muda completamente o jogo em um exploit.

A ideia central

Muitas vulnerabilidades não permitem controlar diretamente o EIP/RIP da forma clássica. Às vezes, o atacante possui apenas controle parcial do contexto de execução, como o conteúdo de determinados registradores.

Nesses casos, um registrador controlável pode se tornar a ponte para o payload.

O processo geralmente segue esta lógica:

O atacante injeta ou posiciona um payload em memória.
Manipula um registrador para apontar para essa região.
Redireciona a execução para uma instrução CALL REG.
O processador “salta” diretamente para o payload.

Na prática:

EAX -> buffer controlado
CALL EAX

Resultado: execução arbitrária.

Por que isso é útil?

Porque o exploit nem sempre precisa saltar diretamente para o shellcode.

Essa é uma ideia importante que muitos iniciantes ignoram: o endereço sobrescrito no EIP pode apontar apenas para um mecanismo de redirecionamento.

O exploit real pode estar em outro lugar da memória.

Isso abriu espaço para diversas abordagens:

trampolins de execução;
pivôs de stack;
ROP;
JOP;
cadeias híbridas de redirecionamento.

CALL REG foi extremamente útil em cenários onde:

havia controle sobre registradores;
o shellcode estava em heap ou stack;
existiam restrições de caracteres;
o overwrite do EIP era limitado;
ASLR era parcial ou inexistente.
Encontrando CALL REG

Durante análise de módulos carregados, o atacante busca instruções úteis dentro de DLLs ou executáveis mapeados em memória.

Exemplos clássicos:

CALL ESP
CALL EAX
JMP ECX
JMP EDX

Em ambientes Windows antigos, módulos sem ASLR eram ouro puro para isso.

A Microsoft KernelBase.dll
 frequentemente aparecia em estudos clássicos porque continha gadgets previsíveis em determinados cenários.
 <br>
<h3>JMP ESP</h3>

Se CALL REG é um trampolim genérico, JMP ESP virou praticamente um símbolo da exploração clássica de stack overflow em Windows x86.

A lógica é extremamente elegante.

O papel do ESP

O registrador ESP aponta para o topo da stack.

Em um buffer overflow tradicional, o payload costuma ficar armazenado justamente na pilha. Após sobrescrever o EIP, o atacante precisa fazer a execução “voltar” para aquela região.

É aqui que entra:

JMP ESP

Essa instrução simplesmente faz:

EIP = ESP

Ou seja: execute o que estiver no topo da stack.

Se o shellcode estiver ali, acabou o jogo.

Fluxo clássico do exploit

Um cenário típico:

[ buffer ][ padding ][ novo EIP ][ shellcode ]

O atacante:

estoura o buffer;
sobrescreve o EIP;
coloca no EIP o endereço de um JMP ESP;
deixa o shellcode logo após.

Quando o programa retorna:

RET
-> EIP = endereço do JMP ESP
-> JMP ESP
-> execução vai para a stack
-> shellcode executa

Minimalista. Brutalmente eficiente.

Por que JMP ESP virou tão famoso?

Porque durante muitos anos essa técnica funcionava de forma absurdamente confiável em aplicações vulneráveis.

Bastava:

encontrar um módulo sem ASLR;
localizar um JMP ESP;
controlar o overflow.

Ferramentas como:

Immunity Debugger;
Mona.py;
OllyDbg;

popularizaram a caça por gadgets desse tipo.

Não era raro encontrar algo como:

77C35459  JMP ESP

em uma DLL carregada de forma estática no processo.

O problema das mitigações modernas

CALL REG e JMP ESP ainda são importantes didaticamente, mas o cenário moderno mudou bastante.

Hoje, mecanismos como:

DEP/NX;
ASLR;
CFG;
Stack Cookies;
CET;

transformaram o exploit development em algo muito mais próximo de engenharia de execução do que simples sobrescrita de retorno.

O clássico:

JMP ESP -> shellcode na stack

muitas vezes falha imediatamente por DEP.

Foi justamente isso que impulsionou:

ROP chains;
retorno para APIs;
memory spraying;
stack pivoting;
JOP/COP.

Mesmo assim, entender JMP ESP ainda é fundamental porque ele ensina o núcleo da exploração:

controlar o fluxo de execução usando o estado interno do processo.

E isso nunca deixou de ser relevante.
    `
  },
  "fragment_007":{
  title: "BOPLA: Falhas de Autorização no Nível de Propriedades de Objetos ",
  date: "11-12-2026",
  category: "web",
  content: `

1. Contexto
A Broken Object Property Level Authorization (BOPLA), ou falha de autorização no nível de propriedades de objetos, ocorre quando uma API permite que um usuário leia ou modifique propriedades de um objeto sem possuir autorização para realizar essas operações. O problema não está necessariamente no acesso ao objeto inteiro, mas na ausência de controles adequados sobre cada propriedade exposta.

Imagine uma biblioteca com um sistema de autoatendimento para empréstimo de livros. Os livros são classificados como “Comuns” ou “Raros”, e os raros só podem ser retirados por membros com autorização especial. Se o sistema permitir que o usuário altere o status de um livro de “Comum” para “Raro” sem verificar suas permissões, haverá uma falha de controle de acesso. Nesse exemplo, a biblioteca representa o sistema computacional, os livros raros representam dados ou recursos sensíveis e a alteração do status representa a modificação de uma propriedade.

Em APIs, objetos representam conjuntos de dados e podem conter várias propriedades. Um objeto de usuário, por exemplo, pode incluir name, address e phone number. Algumas propriedades podem ser consultadas ou atualizadas pelo usuário, enquanto outras devem permanecer restritas.

Uma propriedade de objeto (object property) é um atributo específico de um objeto que pode ser exposto ou manipulado por meio de uma API. Quando a aplicação não verifica adequadamente as permissões associadas a cada propriedade, o usuário pode obter acesso a dados ou funcionalidades que deveriam estar protegidos.

2. Como a BOPLA se manifesta
A vulnerabilidade pode se manifestar de duas formas principais:

Exposição não autorizada de propriedades: o usuário consegue ler informações que não deveria poder consultar.
Modificação não autorizada de propriedades: o usuário consegue alterar atributos sensíveis ou restritos.
Uma causa comum é o mapeamento direto de parâmetros enviados pelo cliente para propriedades de um modelo interno, sem validação de autorização por propriedade. Embora seja legítimo permitir que um usuário atualize determinados campos, isso não significa que todos os atributos do objeto devam estar disponíveis para alteração.

Quando uma API aceita automaticamente valores fornecidos pelo cliente e os aplica a propriedades internas, um atacante pode acrescentar parâmetros à requisição para tentar acessar informações restritas ou modificar atributos protegidos. A validação de tipos, isoladamente, não resolve o problema: também é necessário verificar se a operação e a propriedade são permitidas para aquele usuário.

3. Por que a BOPLA é perigosa?
Classificação de explorabilidade: 3, indicando que a vulnerabilidade é relativamente fácil de explorar.

Pontuação de prevalência: 2.

A BOPLA pode permitir a exposição de dados sensíveis, a manipulação de informações críticas e o escalonamento de privilégios. Por exemplo, somente um administrador deveria poder alterar a função de uma conta para administrador. Se a API aceitar a propriedade de função enviada pelo próprio usuário sem verificar a autorização, um usuário comum poderá tentar elevar seus privilégios.

4. Impactos potenciais
Escalonamento de privilégios: alteração de propriedades relacionadas a funções, permissões ou níveis de acesso.
Exposição de dados sensíveis: acesso indevido a dados de cartões de crédito, números de identificação pessoal e outras informações pessoais identificáveis (Personally Identifiable Information, PII).<br>
Manipulação de contas: dependendo das propriedades expostas e das regras da aplicação, criação, alteração ou exclusão indevida de contas.
Comprometimento adicional: em cenários mais graves, privilégios obtidos indevidamente podem facilitar outras ações maliciosas, inclusive a instalação de malware ou ransomware, caso existam condições que permitam essas operações.

5. Recomendações de prevenção
<ul>
<li>Trate toda entrada do cliente como não confiável: não presuma que os parâmetros enviados são legítimos apenas porque a requisição veio de um usuário autenticado.<br>
<li>Valide as entradas: verifique tipos, formatos, valores permitidos e restrições aplicáveis a cada parâmetro.<br>
<li>Evite o mapeamento indiscriminado de propriedades: não associe automaticamente todos os campos recebidos às propriedades dos modelos internos.<br>
<li>Use listas de permissões (allowlists): defina explicitamente quais propriedades podem ser lidas ou alteradas em cada operação.<br>
<li>Valide as respostas com esquemas: garanta que a resposta contenha somente os campos previstos para o contexto da operação.<br>
<li>Minimize a exposição de dados: retorne apenas as propriedades necessárias à funcionalidade solicitada.<br>
<li>Restrinja o acesso a dados sensíveis: avalie se a API realmente precisa consultar ou processar PII e outras informações confidenciais.<br>
<li>Analise o fluxo de dados: inclua na análise os dados recebidos de serviços e fontes de terceiros.<br>
<li>Filtre e mascare dados no servidor: não dependa do cliente para impedir a exposição de informações restritas.<br>
<li>Evite mensagens de erro excessivamente detalhadas: não revele estruturas internas ou detalhes de implementação desnecessários.<br>
</ul>
6. Cenários de ataque
6.1. Cenário 1 — Exposição de propriedades de usuários
Um aplicativo de relacionamentos permite que os usuários denunciem outros usuários por comportamento inadequado. Ao clicar no botão de denúncia, a seguinte requisição GraphQL é enviada:
<code>
POST /graphql
{
  "operationName":"reportUser",
  "variables":{
    "userId": 313,
    "reason":["offensive behavior"]
  },
  "query":"mutation reportUser($userId: ID!, $reason: String!) {
    reportUser(userId: $userId, reason: $reason) {
      status
      message
      reportedUser {
        id
        fullName
        recentLocation
      }
    }
  }"
}
</code>
O endpoint é vulnerável se permitir que o usuário autenticado consulte propriedades sensíveis do usuário denunciado, como fullName e recentLocation, sem autorização para acessá-las. A legitimidade da operação de denúncia não implica que o solicitante deva receber todos os dados associados ao usuário denunciado.

Ponto de análise: verifique se a API restringe as propriedades retornadas de acordo com as permissões do solicitante e a finalidade da operação.

6.2. Cenário 2 — Modificação de uma propriedade financeira
Uma plataforma de marketplace permite que anfitriões (hosts) disponibilizem apartamentos para locação por hóspedes (guests). Nesse fluxo, o anfitrião precisa aprovar a reserva antes que a plataforma cobre a hospedagem do hóspede.

A requisição legítima para POST /api/host/approve_booking contém:
<code>
{
  "approved": true,
  "comment": "Check-in is after 3pm"
}
</code>
O anfitrião reutiliza a requisição e acrescenta uma propriedade adicional:
<code>
{
  "approved": true,
  "comment": "Check-in is after 3pm",
  "total_stay_price": "$1,000,000"
}
</code>
O endpoint é vulnerável se aceitar total_stay_price e utilizar o valor enviado para alterar o preço da reserva sem verificar se o anfitrião tem autorização para modificar essa propriedade. Se o valor fornecido pelo cliente for usado diretamente no processamento da cobrança, o hóspede poderá receber uma cobrança indevida.

Ponto de análise: propriedades financeiras devem ser calculadas ou validadas no servidor com base em regras de negócio confiáveis. A aprovação da reserva não deve conceder automaticamente permissão para alterar seu preço.

6.3. Cenário 3 — Alteração indevida do status de moderação
Uma rede social baseada em vídeos curtos aplica restrições de conteúdo e mecanismos de moderação. Mesmo quando um vídeo é bloqueado, o usuário consegue atualizar sua descrição por meio da seguinte requisição:
<code>
PUT /api/video/update_video

{
  "description": "a funny video about cats"
}
</code>
O usuário reutiliza a requisição legítima e acrescenta a propriedade:
<code>
{
  "description": "a funny video about cats",
  "blocked": false
}
</code>
O endpoint é vulnerável se permitir que o usuário modifique a propriedade interna blocked sem autorização. Nesse caso, ele pode tentar alterar o valor de true para false e remover o bloqueio aplicado ao próprio conteúdo.

A falha ocorre porque uma operação destinada à atualização da descrição também permite modificar uma propriedade responsável pelo controle de moderação.

Ponto de análise: o endpoint deve aceitar somente as propriedades necessárias para atualizar a descrição. O estado de moderação deve ser controlado por mecanismos autorizados no servidor, e não por parâmetros arbitrários enviados pelo usuário.

7. Conclusão e principais pontos
A BOPLA evidencia que autenticação e autorização no nível do objeto não são suficientes quando a API não controla quais propriedades podem ser lidas ou modificadas em cada operação. Um usuário pode ter permissão para interagir com determinado objeto sem ter autorização para acessar todos os seus atributos.

Verifique a autorização no nível de cada propriedade sensível, tanto nas respostas quanto nas operações de escrita.
Não confie em parâmetros adicionais enviados pelo cliente nem em campos ocultos na interface: a validação precisa ocorrer no servidor.
Use listas de permissões por operação e retorne somente os dados necessários.
Teste se propriedades como funções, preços e estados de moderação podem ser consultadas ou alteradas por usuários sem a permissão correspondente.
Na prática, a análise de BOPLA deve considerar não apenas quais endpoints o usuário pode chamar, mas também quais propriedades cada endpoint aceita e retorna, e sob quais condições de autorização.
`
},

};

