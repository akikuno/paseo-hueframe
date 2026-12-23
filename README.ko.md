# HueFrame for Paseo

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [繁體中文（台灣）](./README.zh-TW.md) · **한국어** · [Tiếng Việt](./README.vi.md)

v0.4.0 · Desktop / Web · Paseo 0.21.6 이상 필요

작업 공간이나 프로젝트마다 테두리 또는 가로선 색상을 지정해 여러 창을 구분할 수 있습니다. 테마와 운영체제의 제목 표시줄은 그대로 유지됩니다. Android와 iOS는 지원하지 않습니다.

![산호색, 노란색, 민트색 테두리로 구분한 세 작업 공간](./assets/overview-en.png)

## 설치 및 업데이트

설정 → 플러그인에서 플러그인을 활성화한 다음 소스에서 설치하는 옵션을 선택하고 아래 식별자를 붙여 넣으세요.

```text
github:akikuno/paseo-hueframe
```

v0.2.0 이하에서 이전하려면 paseo-peacock을 비활성화하고 위 식별자로 HueFrame을 설치하세요. 동일한 브라우저 프로필과 출처에서 저장된 색상을 한 번 가져옵니다. 이후 업데이트는 다음 명령을 사용하세요.

```powershell
paseo plugin update paseo-hueframe
```

## 설정에서 색상 변경하기

1. 설정 → 플러그인 → HueFrame을 엽니다. `Workspace colors`에서 작업 공간, 프로젝트 또는 브랜치 이름으로 검색하세요. `Current`는 현재 또는 가장 최근에 연 작업 공간입니다.
2. 해당 행이나 `Change color`를 누릅니다. 먼저 `Apply to`에서 적용 범위를 선택하세요. 프로젝트 공통 색상은 `Project`, 선택한 작업 공간만의 색상은 `Workspace`를 선택합니다.
3. 색상 견본이나 색상 선택기를 사용하거나 `#3B82F6` 같은 16진수 색상 코드를 입력하세요. `Random`을 누르면 임의의 색상이 선택됩니다. 변경 사항은 테두리에 바로 표시됩니다.
4. `Save`로 저장합니다. `Cancel` 또는 Esc를 누르면 저장하지 않은 변경 사항이 취소됩니다.

![HueFrame 색상 설정과 네 가지 테두리 스타일](./assets/detail-en.png)

### 단축키

작업 공간에서 macOS에서는 ⌘K, Windows와 Linux에서는 Ctrl+K를 누르고 `HueFrame`을 검색한 다음 아래 명령을 선택하세요.

`HueFrame: Change Workspace or Project Color`

### 테두리 설정

| 항목 | 설명 |
|---|---|
| `Style` | `Border`(네 면, 기본값), `Top bar`(위), `Bottom bar`(아래), `Top + bottom`(위아래) |
| `Width` | 선 두께 1–12px(기본값 3px) |
| `Active` | 활성 창의 불투명도 1–100%(기본값 100%) |
| `Inactive` | 비활성 창의 불투명도 0–100%(기본값 50%) |

### 색상 우선순위와 초기화

목록에는 색상 견본과 설정 출처가 표시됩니다. `Default`는 테두리 없음, `Project`는 프로젝트 공통 색상, `Workspace`는 공통 색상보다 우선하는 개별 설정입니다.

예를 들어 프로젝트를 파란색으로, 작업 공간 하나만 주황색으로 설정했다고 가정해 보세요. 파란색으로 되돌리려면 `Workspace`를 선택하고 `Reset`을 누릅니다. 프로젝트 공통 색상을 지우려면 `Project`를 선택하고 `Reset`을 누릅니다. 작업 공간별 설정은 유지됩니다. **초기화는 즉시 적용됩니다.**

## 저장 방식과 제한 사항

색상은 작업 공간 또는 프로젝트 ID를 기준으로 Paseo 호스트에 저장됩니다. 같은 호스트에 연결된 기기끼리 공유하며 열려 있는 창에는 새로 고침 없이 반영됩니다. 같은 호스트를 사용하는 모든 사람에게 같은 색상이 표시됩니다. 서로 다른 호스트 간에는 동기화되지 않습니다. 플러그인을 제거하면 호스트에 저장된 색상도 삭제됩니다.

각 브라우저의 localStorage에도 사본이 남으므로 호스트가 오프라인이어도 테두리가 표시됩니다. 저장과 Reset에는 호스트 연결이 필요합니다. v0.3.2 이하에서 업데이트한 기기가 처음 연결되면 기존 색상을 호스트에 추가합니다. 같은 작업 공간이나 프로젝트의 색상이 호스트에 이미 있으면 호스트의 색상을 사용합니다.

Paseo의 URL 구조나 DOM이 바뀌면 표시 방식에 영향을 줄 수 있습니다.

## 명령줄 및 로컬 설치

설치 방법은 하나만 선택하세요. 로컬 설치 시 ZIP 파일을 풀고 `paseo-plugin.json`이 있는 폴더에서 PowerShell을 엽니다. 설치 후에도 폴더를 유지하세요. npm install이나 빌드는 필요하지 않습니다.

### GitHub에서 설치

```powershell
paseo plugin install github:akikuno/paseo-hueframe
```

### 로컬 폴더에서 설치

```powershell
paseo plugin install .
```

### 상태 확인, 로컬 변경 사항 다시 로드, 비활성화 또는 제거

- `paseo plugin ls paseo-hueframe`
- `paseo plugin reload paseo-hueframe`
- `paseo plugin disable paseo-hueframe`
- `paseo plugin remove paseo-hueframe`

## 테스트

Node.js 24로 모의 테스트를 실행합니다. 선택 사항인 Python 브라우저 테스트에는 Playwright와 Chromium이 필요하며 이 테스트도 모의 Paseo API를 사용합니다.

```text
node tests/client.mjs
python tests/browser.py
```

Paseo 0.21.6으로 빌드하고 Windows의 Chrome에서 모의 Paseo 환경으로 테스트했습니다. Windows에서 플러그인 시작을 확인했습니다. Windows, macOS, Linux 데스크톱 앱의 화면 표시는 아직 확인하지 않았습니다.

---

John Papa의 [Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock)에서 영감을 받아 독립적으로 개발한 플러그인입니다. 두 프로젝트와 제휴 관계가 없으며 공식 인증을 받지 않았습니다.
