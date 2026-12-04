# context-band

Claude Code 입력창 바로 위에 컨텍스트 사용량을 보여 주는 모드입니다.

- 첫 줄: 사용량 / 전체 (비율)과 남은 공간
- 둘째 줄: 항목별 색으로 나뉜 가로 막대 (차 있는 부분 `█`, 남은 공간 `░`)
- 셋째 줄: 색 네모 + 항목 이름 + 사용량 (시스템 지침, 도구, MCP 도구, 메모리 파일, 스킬, 대화, 압축 여유분, 남은 공간)

세션이 시작될 때와 응답이 끝날 때마다 새로 읽습니다. 숫자는 `/context` 와 같은 분류를 빠른 추정으로 센 값이라 조금 다를 수 있습니다. 필요할 때만 불러오는 도구 목록은 실제로 자리를 차지하지 않아 막대에서 뺐습니다.

## 설치

터미널의 Claude Code 입력창에서:

```
/plugin install context-band --marketplace kyuhyi/claude-context-band
```

`Add marketplace?` 에 `y`, 범위는 user(기본)를 Enter 로 고르면 됩니다.

셸에서:

```
claude plugin install context-band --marketplace kyuhyi/claude-context-band
```

데스크톱 앱에서 `/plugin` 이 안 되면: 입력창 옆 **+** → **Plugins** → **Add marketplace** 에 `kyuhyi/claude-context-band` → **Add plugin**.

모드 기능이 있는 최신 Claude Code 가 필요합니다.

## 라이선스

MIT — [LICENSE](LICENSE)
