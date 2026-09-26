import { workspace, ExtensionContext, window } from 'vscode';
import {
    LanguageClient,
    LanguageClientOptions,
    ServerOptions
} from 'vscode-languageclient/node';

let client: LanguageClient;

function getDefaultCompilerName(): string {
    const platform = process.platform;

    if (platform === 'win32') {
        return 'apic-windows-x64.exe';
    } else if (platform === 'darwin') {
        return 'apic-macos-x64';
    } else {
        return 'apic-linux-x64';
    }
}

export function activate(context: ExtensionContext) {
    const config = workspace.getConfiguration('apic');
    const compilerPath = config.get<string>('compilerPath') || getDefaultCompilerName();
    console.log(`apic path: ${compilerPath}`);

    const serverOptions: ServerOptions = {
        command: compilerPath,
        args: ['lsp'],
        options: {
            env: { ...process.env }
        }
    };

    const outputChannel = window.createOutputChannel("Apica Language Server");

    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ scheme: 'file', language: 'apica' }],
        outputChannel,
        traceOutputChannel: outputChannel,
    };

    client = new LanguageClient(
        'apica-lsp',
        'Apica Language Server',
        serverOptions,
        clientOptions
    );

    client.start().then(() => {
        window.setStatusBarMessage('Apica Language Server connected!', 3000);
    }).catch((error) => {
        window.showErrorMessage(`Unable to launch Apica Language Server: ${error.message}`);
    });
}

export function deactivate(): Thenable<void> | undefined {
    if (!client) {
        return undefined;
    }
    return client.stop();
}