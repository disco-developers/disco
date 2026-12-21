[![License: MIT](https://img.shields.io/badge/license-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Coverage](https://codecov.io/gh/our-creativity/disco/graph/badge.svg?token=Z19R32RJ22)](https://codecov.io/gh/our-creativity/disco)
[![GitHub issues](https://img.shields.io/github/issues/disco-developers/disco)](https://github.com/disco-developers/disco/issues/)
[![GitHub pull-requests](https://img.shields.io/github/issues-pr/disco-developers/disco.svg)](https://gitHub.com/disco-developers/disco/pull/)
[![pub.dev Version (including pre-releases)](https://img.shields.io/pub/v/disco?include_prereleases)](https://pub.dev/packages/disco)
[![GitHub stars](https://img.shields.io/github/stars/disco-developers/disco)](https://gitHub.com/disco-developers/disco/stargazers/)

# Disco

Disco is a Flutter library that provides scoped dependency injection in a way that is:

- **production-ready**
- **simple to use**
- **type-safe**
- designed with **Flutter-friendly syntax**
- **testable**
- **independent** of state management solutions

The full documentation can be consulted [here](https://disco.mariuti.com).

## Table of contents

- [Simple usage example](#simple-usage-example)
- [What makes this library unique](#what-makes-this-library-unique)
- [Trade-offs](#trade-offs)
- [Examples](#examples)
- [Additional information](#additional-information)

## Simple usage example

Disco supports more advanced features, such as providers with an argument, but the basics fit in three steps:

1. Define a provider at the top level.

   ```dart
   final modelProvider = Provider((context) => Model());
   ```

   **Note:** no state is stored in the provider itself: see it solely as a type-safe identifier.

2. Insert the provider into a `ProviderScope`, at the point of the widget tree where its value should be available.

   ```dart
   ProviderScope(
     providers: [modelProvider()],
     child: MyWidget(),
   )
   ```

   **Note:** a provider is always _called_ when it is inserted, e.g. `modelProvider()`. The call does not create anything by itself: it is where you pass what may differ from scope to scope, i.e. the argument of a provider created with `Provider.withArgument` and, if needed, `lazy: false` to create the value as soon as the scope is mounted.

   **Note:** the value is created and stored inside this `ProviderScope`, and it is disposed when the scope is disposed. This makes Disco ideal for **local state**.

3. Inject the value in any widget below the scope.

   ```dart
   class InjectingWidget extends StatelessWidget {
     const InjectingWidget({super.key});

     @override
     Widget build(BuildContext context) {
       final model = modelProvider.of(context);
       return Text(model.toString());
     }
   }
   ```

   **Note:** the `ProviderScope` of step 2 must be an ancestor of `InjectingWidget`.

## What makes this library unique

Disco draws inspiration from [Provider](https://pub.dev/packages/provider) and [Riverpod](https://pub.dev/packages/riverpod), the two most widely used DI libraries in Flutter:

- **Provider** scopes its values through the widget tree, but it identifies them by type, so a widget cannot access two values of the same type.
- **Riverpod** supports multiple providers of the same type, but their state is usually held by a single `ProviderScope` at the top of the app, so it behaves as if it were global, detached from where it is used in the widget tree.

Disco combines the strengths of both: it is — **to our knowledge** — the **only solution** that supports **multiple providers of the same type** (without wrapper types or string keys) while keeping their values **local to the widget tree**.

For a detailed look at the pain points of Provider and Riverpod, and how Disco addresses them, see [Comparison with alternatives](https://disco.mariuti.com/miscellaneous/comparison-with-alternatives/).

## Trade-offs

Below is a comparison of the trade-offs between the primary provider-based dependency injection packages — Provider and Riverpod — and Disco, this new alternative.

> Note that many state management libraries rely on these packages for dependency injection; for example, [Bloc offers `BlocProvider`](https://pub.dev/packages/flutter_bloc#blocprovider), which builds on top of Provider.

| Feature / DI Library                                              | Provider                                              | Riverpod                                                  | Disco                                                                                            |
| ----------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Multiple providers of same type**                               | ❌ Type is leveraged                                  | ✅ Provider instance is leveraged                         | ✅ Provider instance is leveraged                                                                |
| **Lifecycle management**                                          | ✅ Widget tree                                        | ❌ Usually the topmost `ProviderScope`, or `autoDispose`  | ✅ Widget tree                                                                                   |
| **Works with default Flutter widgets**                            | ✅ Compatible                                         | ❌ `ConsumerWidget` required                              | ✅ Compatible                                                                                    |
| **Local state endorsed**                                          | ✅ Yes                                                | ❌ No                                                     | ✅ Yes                                                                                           |
| **Circular dependencies possible**                                | ✅ Never                                              | ❌ Yes, if the app is not carefully architected           | ⚠️ Only within a single `ProviderScope`, reported with the whole dependency chain                |
| **Reactivity methods included**                                   | ✅ `context.watch`                                    | ✅ `ref.watch`, `ref.listen`                              | ❌ Deliberately unopinionated¹                                                                   |
| **Mutable state support**                                         | ⚠️ Usually done via `ChangeNotifier`                  | ✅ Built-in                                               | ⚠️ Allows mutable inner state via observables/signals                                            |
| **Compile-time safety**                                           | ❌ Runtime error if provider not found                | ✅ No missing-provider errors                             | ❌ Runtime error if provider not found²                                                          |
| **Fallback support**                                              | ✅ Nullable type, e.g. `context.read<Model?>()`       | ✅ No need                                                | ✅ `maybeOf(context)` for optional injection                                                     |
| **Modal compatibility**                                           | ⚠️ Needs to specify all required providers one by one | ✅ Usually placed at the root, no special handling needed | ✅ `ProviderScopePortal` gives access to all the providers of the tree the modal was opened from |
| **API simplicity**                                                | ✅ Simple                                             | ⚠️ Requires learning `WidgetRef`, `ConsumerWidget`, ...   | ✅ Very simple                                                                                   |
| **Ease of integration into 3rd-party state management solutions** | ❌ Requires wiring                                    | ❌ Requires wiring                                        | ✅ No integration needed, works out of the box                                                   |

¹ In Disco's defense regarding the **Reactivity methods included** point:

- Including a `watch` method, like Provider and Riverpod do, is not necessary. Instead of using `watch`, an observable/signal can be injected and its relative widget can be used to react to changes. This reduces this library's codebase, prevents possible bugs and allows the state-management library of your choice to be used for the reactivity.

² In Disco's defense regarding the **Compile-time safety** point:

- Total compile-time safety is not possible with an approach leveraging scoped DI, which is a pattern ubiquitously used in Flutter and third-party libraries (think about how many times you have already read `MediaQuery.of(context)`, `GoRouter.of(context)`, ...).
- Disco providers also have a `maybeOf(context)` method, which can help if the presence of a provider cannot be guaranteed.
- The error shows the type of the missing provider (and its `debugName`, if set), and its stack trace points to the file, line and column of the failed injection.

## Examples

There are multiple examples on the repository:

- [basic](https://disco.mariuti.com/examples/basic/) A basic example showing the basic usage of Disco.
- [solidart](https://disco.mariuti.com/examples/solidart/) An example showcasing the power of the `ProviderScope` widgets combined with solidart reactivity.
- [bloc](https://disco.mariuti.com/examples/bloc/) An example showcasing how to provide a light/dark theme Cubit with Disco.
- [auto_route](https://disco.mariuti.com/examples/auto-route/) An example showing how to share a provider between multiple pages without scoping the entire app.
- [preferences](https://disco.mariuti.com/examples/preferences/) An example showing how to provide async objects with Disco.

## Additional information

### State management

As mentioned earlier in the trade-offs section, this package is not opinionated about reactivity: feel free to use your
state management solution of choice (as long as it is compatible with the
concepts of the library).

#### Compatible solutions

Compatible state management solutions are those whose signals/observables can be created locally and passed as arguments, such as

- [`solidart`](https://pub.dev/packages/flutter_solidart) (a solution maintained by the creators of `disco` built to work really well alongside it),
- `ValueNotifier`/`ChangeNotifier` (Flutter's, for those looking to use the bare minimum),
- [`bloc`](https://pub.dev/packages/flutter_bloc) (a popular state management library)
  - **Note:** the usage of `BlocProvider` should be replaced with the providers present in this library.
  - **Note:** using `SignalBuilder` from Solidart with `disco` feels more ergonomic than combining Bloc's `BlocBuilder` with `disco`. If you want a no-boilerplate setup, we recommend going with Solidart instead of Bloc.

#### Incompatible solutions

State management solutions that come with their own dependency injection, whose state usually lives in a single scope at the top of the app, such as [`riverpod`](https://pub.dev/packages/riverpod), are not meant to be combined with this library.

### Contributions

PRs are welcome, especially for documentation and more examples.
New features or breaking changes will have to be motivated.

### Development Activity

This package is intentionally small and feature-complete, so you might not see frequent updates — but don’t worry; it is still actively maintained, and you can get help anytime from the community/devs if needed.
