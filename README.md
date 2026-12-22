# comp-gen

정해진 폴더 규칙대로 React 컴포넌트, 페이지, 훅 파일을 만들어 주는 CLI입니다.

## 사용법

```bash
npx comp-gen                                   # 질문에 답하며 생성
npx comp-gen molecule LikeButton               # 바로 생성
npx comp-gen sub SearchHistory --parent organism/SearchSection
npx comp-gen page WishlistPage
npx comp-gen hook useSearchHistory
```

| type       | 만들어지는 위치                      | 파일                                        |
| ---------- | ------------------------------------ | ------------------------------------------- |
| `atom`     | `src/components/atom/<Name>`         | `<Name>.tsx`, `<Name>.types.ts`, `index.ts` |
| `molecule` | `src/components/molecule/<Name>`     | `<Name>.tsx`, `<Name>.types.ts`, `index.ts` |
| `organism` | `src/components/organism/<Name>`     | `<Name>.tsx`, `<Name>.types.ts`, `index.ts` |
| `sub`      | `<부모 컴포넌트>/_components/<Name>` | `<Name>.tsx`, `<Name>.types.ts`, `index.ts` |
| `page`     | `src/pages/<Name>`                   | `<Name>.tsx`, `index.ts`                    |
| `hook`     | `src/hooks`                          | `<useName>.ts`                              |

| 옵션              | 설명                                                             |
| ----------------- | ---------------------------------------------------------------- |
| `--parent <경로>` | `sub`의 부모 컴포넌트 (`src/components` 기준)                    |
| `--src <경로>`    | `src` 폴더 직접 지정 (기본: 가장 가까운 `package.json` 옆 `src`) |
| `--dry-run`       | 파일을 만들지 않고 만들 파일만 보여줌                            |

이미 있는 파일은 덮어쓰지 않습니다.
