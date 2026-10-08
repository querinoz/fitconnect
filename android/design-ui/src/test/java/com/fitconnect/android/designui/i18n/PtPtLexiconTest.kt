package com.fitconnect.android.designui.i18n

import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * The default `values/` locale is pt-PT. Fails on Brazilian-Portuguese vocabulary in any module's
 * default strings (e.g. "Configurações" instead of "Definições"). Add pairs here as they are found.
 */
class PtPtLexiconTest {
    private val ptBrToPtPt = linkedMapOf(
        "Configurações" to "Definições",
        // "Configuração" (setup) is valid pt-PT; only the settings menu name differs.
        "Usuário" to "Utilizador",
        "Celular" to "Telemóvel",
        "Cadastro" to "Registo",
        "Cadastrar" to "Registar",
        "Registro" to "Registo",
        "Registrar" to "Registar",
        "Arquivo" to "Ficheiro",
        "Baixar" to "Transferir",
        "Salvar" to "Guardar",
        "Senha" to "Palavra-passe",
        "Contato" to "Contacto",
        "Esporte" to "Desporto",
        "Academia" to "Ginásio",
        "Câmera" to "Câmara",
        "Gerenciar" to "Gerir",
        "Compartilhar" to "Partilhar",
        "Excluir" to "Eliminar",
        "Deletar" to "Eliminar",
        "Aplicativo" to "Aplicação",
        "Tela" to "Ecrã",
        "Equipe" to "Equipa",
        "Treinamento" to "Treino",
        "Ônibus" to "Autocarro",
        "Você" to "Tu",
    )

    private fun defaultStringFiles(): List<File> {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }
            .first { File(it, "settings.gradle.kts").exists() }
        return root.listFiles().orEmpty()
            .map { File(it, "src/main/res/values") }
            .filter { it.isDirectory }
            .flatMap { dir -> dir.listFiles { f -> f.name.endsWith(".xml") }.orEmpty().toList() }
    }

    @Test
    fun defaultLocaleHasNoBrazilianPortugueseTerms() {
        val files = defaultStringFiles()
        assertTrue("expected default string files", files.size >= 4)
        val hits = mutableListOf<String>()
        for (f in files) {
            val text = f.readText()
            for ((br, pt) in ptBrToPtPt) {
                val re = Regex("(?<![\\p{L}])" + Regex.escape(br) + "(?![\\p{L}])", RegexOption.IGNORE_CASE)
                re.findAll(text).forEach { m ->
                    val line = text.substring(0, m.range.first).count { it == '\n' } + 1
                    hits += "${f.parentFile.parentFile.parentFile.parentFile.parentFile.name}/${f.name}:$line \"${m.value}\" -> use \"$pt\""
                }
            }
        }
        assertTrue("pt-BR terms in pt-PT strings:\n" + hits.joinToString("\n"), hits.isEmpty())
    }
}
