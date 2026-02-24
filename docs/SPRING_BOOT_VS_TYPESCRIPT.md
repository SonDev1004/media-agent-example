# Spring Boot vs Node.js/TypeScript - Kiến trúc Application Layer

## 🤔 Câu hỏi: "Trong Spring Boot có interface cho Application Service, còn TypeScript thì sao?"

## 📊 So sánh 2 kiến trúc

### 🟢 SPRING BOOT - Có Interface cho Application Service

```
┌─────────────────────────────────────────────────────────┐
│                  PRESENTATION LAYER                      │
│                  (@RestController)                       │
└───────────────────────┬─────────────────────────────────┘
                        ↓ @Autowired
┌───────────────────────┴─────────────────────────────────┐
│              APPLICATION LAYER - INTERFACE               │
│                  (CreateStreamService)                   │
└───────────────────────┬─────────────────────────────────┘
                        ↑ implements
┌───────────────────────┴─────────────────────────────────┐
│         APPLICATION LAYER - IMPLEMENTATION               │
│              (CreateStreamServiceImpl)                   │
└───────────────────────┬─────────────────────────────────┘
                        ↓ @Autowired
┌───────────────────────┴─────────────────────────────────┐
│              DOMAIN LAYER - INTERFACE                    │
│                (StreamRepository)                        │
└───────────────────────┬─────────────────────────────────┘
                        ↑ implements
┌───────────────────────┴─────────────────────────────────┐
│         INFRASTRUCTURE LAYER - IMPLEMENTATION            │
│            (StreamRepositoryImpl / JPA)                  │
└─────────────────────────────────────────────────────────┘
```

### 🔵 NODE.JS/TYPESCRIPT - KHÔNG có Interface cho Application Service

```
┌─────────────────────────────────────────────────────────┐
│                  PRESENTATION LAYER                      │
│                  (StreamController)                      │
└───────────────────────┬─────────────────────────────────┘
                        ↓ inject via DI Container
┌───────────────────────┴─────────────────────────────────┐
│         APPLICATION LAYER - CONCRETE CLASS               │
│              (CreateStreamAppService)                    │
│                  KHÔNG có interface!                     │
└───────────────────────┬─────────────────────────────────┘
                        ↓ inject
┌───────────────────────┴─────────────────────────────────┐
│              DOMAIN LAYER - INTERFACE                    │
│              (StreamDomainRepository)                    │
└───────────────────────┬─────────────────────────────────┘
                        ↑ implements
┌───────────────────────┴─────────────────────────────────┐
│         INFRASTRUCTURE LAYER - IMPLEMENTATION            │
│            (InMemoryStreamRepository)                    │
└─────────────────────────────────────────────────────────┘
```

---

## 🟢 Kiến trúc SPRING BOOT (Java)

### 📁 Cấu trúc thư mục:

```
src/main/java/com/example/streaming/
├── presentation/
│   └── controller/
│       └── StreamController.java                    # @RestController
│
├── application/
│   ├── service/
│   │   └── CreateStreamService.java                 # ✅ INTERFACE
│   └── impl/
│       └── CreateStreamServiceImpl.java             # Implementation
│
├── domain/
│   ├── entity/
│   │   └── Stream.java                              # Domain Entity
│   └── repository/
│       └── StreamRepository.java                    # ✅ INTERFACE (Spring Data)
│
└── infrastructure/
    └── repository/
        └── StreamRepositoryImpl.java                # JPA Implementation (nếu custom)
```

### ✅ Code mẫu Spring Boot:

#### 1. Presentation Layer

```java
// presentation/controller/StreamController.java
@RestController
@RequestMapping("/api/streams")
public class StreamController {

    // ✅ Inject INTERFACE, không phải implementation
    private final CreateStreamService createStreamService;

    @Autowired
    public StreamController(CreateStreamService createStreamService) {
        this.createStreamService = createStreamService;
    }

    @PostMapping
    public ResponseEntity<StreamResponse> createStream(@RequestBody CreateStreamRequest request) {
        // ✅ Gọi qua interface
        StreamDTO result = createStreamService.execute(request);
        return ResponseEntity.ok(result);
    }
}
```

#### 2. Application Layer - INTERFACE

```java
// application/service/CreateStreamService.java
public interface CreateStreamService {
    StreamDTO execute(CreateStreamRequest request);
}
```

#### 3. Application Layer - IMPLEMENTATION

```java
// application/impl/CreateStreamServiceImpl.java
@Service
public class CreateStreamServiceImpl implements CreateStreamService {

    // ✅ Inject Domain Repository Interface
    private final StreamRepository streamRepository;

    @Autowired
    public CreateStreamServiceImpl(StreamRepository streamRepository) {
        this.streamRepository = streamRepository;
    }

    @Override
    @Transactional
    public StreamDTO execute(CreateStreamRequest request) {
        // 1. Check existence
        if (streamRepository.existsById(request.getId())) {
            throw new StreamAlreadyExistsException();
        }

        // 2. Create entity
        Stream stream = Stream.builder()
            .id(request.getId())
            .rtspUrl(request.getRtspUrl())
            .status(StreamStatus.IDLE)
            .build();

        // 3. Save
        Stream saved = streamRepository.save(stream);

        return StreamMapper.toDTO(saved);
    }
}
```

#### 4. Domain Layer - Repository Interface

```java
// domain/repository/StreamRepository.java
// ✅ Spring Data JPA tự động generate implementation
@Repository
public interface StreamRepository extends JpaRepository<Stream, String> {
    Optional<Stream> findById(String id);
    boolean existsById(String id);
}
```

#### 5. Infrastructure Layer (Optional - nếu cần custom)

```java
// infrastructure/repository/StreamRepositoryImpl.java
// Chỉ cần khi bạn muốn custom query phức tạp
@Repository
public class StreamRepositoryCustomImpl implements StreamRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<Stream> findByCustomCriteria(StreamCriteria criteria) {
        // Custom query logic...
    }
}
```

---

## 🔵 Kiến trúc NODE.JS/TYPESCRIPT

### 📁 Cấu trúc thư mục:

```
src/
├── presentation/
│   └── api/
│       └── StreamController.ts                      # Router
│
├── application/
│   └── service/
│       └── stream/
│           └── CreateStreamAppService.ts            # ✅ CONCRETE CLASS (không có interface)
│
├── domain/
│   ├── entity/
│   │   └── Stream.ts                                # Domain Entity
│   └── repository/
│       └── StreamDomainRepository.ts                # ✅ INTERFACE
│
├── infrastructure/
│   └── repository/
│       └── InMemoryStreamInfraRepository.ts         # Implementation
│
└── config/
    └── DependencyContainer.ts                       # DI Container (thay thế Spring IoC)
```

### ✅ Code mẫu TypeScript:

#### 1. Presentation Layer

```typescript
// presentation/api/StreamController.ts
import { DependencyContainer } from '../../config/DependencyContainer.js'

const container = DependencyContainer.getInstance()

router.post('/streams', async (req, res) => {
  // ✅ Gọi TRỰC TIẾP concrete class (qua Container)
  await container.createStreamService.execute({
    id: new StreamId(req.body.id),
    rtspUrl: req.body.rtspUrl,
    outputPath: req.body.outputPath
  })
  res.status(201).json({ success: true })
})
```

#### 2. Application Layer - CONCRETE CLASS (KHÔNG có interface)

```typescript
// application/service/stream/CreateStreamAppService.ts
export class CreateStreamAppService {
  constructor(
    // ✅ Inject Domain Repository INTERFACE
    private readonly streamDomainRepository: StreamDomainRepository
  ) {}

  async execute(params: { id: StreamId; rtspUrl: string; outputPath: string }): Promise<void> {
    const { id, rtspUrl, outputPath } = params

    // 1. Check existence
    const existed = await this.streamDomainRepository.findById(id)
    if (existed) {
      throw new Error('Stream already exists')
    }

    // 2. Create entity
    const stream = new Stream(id, rtspUrl, 'idle', outputPath)

    // 3. Save
    await this.streamDomainRepository.save(stream)
  }
}
```

#### 3. Domain Layer - Repository Interface

```typescript
// domain/repository/StreamDomainRepository.ts
export interface StreamDomainRepository {
  findById(id: StreamId): Promise<Stream | null>
  save(stream: Stream): Promise<void>
  remove(id: StreamId): Promise<void>
  findAll(): Promise<Stream[]>
}
```

#### 4. Infrastructure Layer - Implementation

```typescript
// infrastructure/repository/InMemoryStreamInfraRepository.ts
export class InMemoryStreamInfraRepository implements StreamDomainRepository {
  private streams: Map<string, Stream> = new Map()

  async findById(id: StreamId): Promise<Stream | null> {
    return this.streams.get(id.toString()) || null
  }

  async save(stream: Stream): Promise<void> {
    this.streams.set(stream.id.toString(), stream)
  }

  async remove(id: StreamId): Promise<void> {
    this.streams.delete(id.toString())
  }

  async findAll(): Promise<Stream[]> {
    return Array.from(this.streams.values())
  }
}
```

#### 5. DI Container (thay thế Spring IoC Container)

```typescript
// config/DependencyContainer.ts
export class DependencyContainer {
  private static instance: DependencyContainer

  // Infrastructure
  private readonly _streamRepository: StreamDomainRepository

  // Application Services (concrete classes)
  private readonly _createStreamService: CreateStreamAppService

  private constructor() {
    // Khởi tạo Infrastructure
    this._streamRepository = new InMemoryStreamInfraRepository()

    // Inject vào Application Services
    this._createStreamService = new CreateStreamAppService(this._streamRepository)
  }

  public static getInstance(): DependencyContainer {
    if (!DependencyContainer.instance) {
      DependencyContainer.instance = new DependencyContainer()
    }
    return DependencyContainer.instance
  }

  public get createStreamService(): CreateStreamAppService {
    return this._createStreamService
  }
}
```

---

## 📊 Bảng so sánh chi tiết

| Tiêu chí                | Spring Boot (Java)                | Node.js/TypeScript                        |
| ----------------------- | --------------------------------- | ----------------------------------------- |
| **Application Service** | Interface + Implementation        | Concrete Class (không interface)          |
| **Presentation inject** | Interface (`CreateStreamService`) | Concrete Class (`CreateStreamAppService`) |
| **Domain Repository**   | Interface (`StreamRepository`)    | Interface (`StreamDomainRepository`)      |
| **DI Container**        | Spring IoC Container (@Autowired) | Custom DI Container (Singleton)           |
| **Transaction**         | @Transactional annotation         | Manual (try-catch, commit/rollback)       |
| **Auto Implementation** | Spring Data JPA tự generate       | Phải viết tay                             |

---

## 🤔 TẠI SAO Spring Boot có Interface cho Application Service?

### Lý do:

#### 1. **Convention của Java/Spring ecosystem**

- Java truyền thống: "Program to interface, not implementation"
- Spring khuyến khích dùng interface ở mọi layer

#### 2. **AOP (Aspect-Oriented Programming)**

- Spring tạo proxy để inject @Transactional, @Cacheable, v.v.
- Proxy dễ tạo hơn khi có interface

```java
@Service
public class CreateStreamServiceImpl implements CreateStreamService {

    @Override
    @Transactional  // ← Spring tạo proxy để wrap transaction
    @Cacheable      // ← Spring tạo proxy để cache
    public StreamDTO execute(CreateStreamRequest request) {
        // ...
    }
}
```

#### 3. **Testing với Mockito**

- Mockito mock interface dễ hơn concrete class

```java
@Test
public void testController() {
    // Mock interface
    CreateStreamService mockService = Mockito.mock(CreateStreamService.class);
    StreamController controller = new StreamController(mockService);
    // ...
}
```

#### 4. **Multiple implementations (hiếm khi cần)**

- Có thể có nhiều implementation (dev, prod, test)

```java
@Service
@Profile("dev")
public class CreateStreamServiceMock implements CreateStreamService {
    // Mock implementation cho dev
}

@Service
@Profile("prod")
public class CreateStreamServiceImpl implements CreateStreamService {
    // Real implementation cho prod
}
```

---

## 🤔 TẠI SAO TypeScript/Node.js KHÔNG dùng Interface cho Application Service?

### Lý do:

#### 1. **Application Service = Use Case cụ thể**

- Mỗi use case chỉ có 1 implementation duy nhất
- Không cần abstract thêm 1 layer nữa

#### 2. **TypeScript không cần interface cho DI**

- Interface trong TypeScript chỉ là compile-time check
- Runtime không tồn tại interface
- Inject trực tiếp concrete class vẫn loosely coupled (qua DI Container)

#### 3. **Không có AOP như Spring**

- TypeScript không có @Transactional, @Cacheable magic
- Decorator tự viết hoặc wrapper thủ công

#### 4. **Testing với Jest - Mock class trực tiếp**

```typescript
// Mock concrete class dễ dàng
jest.mock('../../application/service/stream/CreateStreamAppService')

const mockService = {
  execute: jest.fn().mockResolvedValue(mockStream)
}
```

#### 5. **Clean Architecture thuần túy**

- Application Service không cần interface
- Chỉ Domain Service và Repository cần interface (nếu phụ thuộc Infrastructure)

---

## ⚖️ NÊN DÙNG CÁCH NÀO CHO TYPESCRIPT?

### ❌ CÁCH 1: Bắt chước Spring Boot (KHÔNG NÊN)

```typescript
// ❌ Phức tạp không cần thiết
// application/service/ICreateStreamAppService.ts
export interface ICreateStreamAppService {
    execute(params: CreateStreamCommand): Promise<void>;
}

// application/service/CreateStreamAppService.ts
export class CreateStreamAppService implements ICreateStreamAppService {
    async execute(params: CreateStreamCommand): Promise<void> {
        // ...
    }
}

// Controller
constructor(private readonly createStreamService: ICreateStreamAppService) {}
```

**Vấn đề:**

- ❌ Interface không tồn tại ở runtime (TypeScript compile away)
- ❌ Không có lợi ích như Spring (AOP, auto-proxy)
- ❌ Code phức tạp hơn không mang lại giá trị
- ❌ Vẫn phải dùng DI Container để inject concrete class

### ✅ CÁCH 2: Dùng Concrete Class (NÊN)

```typescript
// ✅ Đơn giản, rõ ràng
// application/service/stream/CreateStreamAppService.ts
export class CreateStreamAppService {
  constructor(
    private readonly streamRepository: StreamDomainRepository // ← Interface ở Domain
  ) {}

  async execute(params: CreateStreamCommand): Promise<void> {
    // Orchestration logic
  }
}

// Controller qua DI Container
const container = DependencyContainer.getInstance()
await container.createStreamService.execute(params)
```

**Lợi ích:**

- ✅ Đơn giản, dễ hiểu
- ✅ Vẫn đạt được Loose Coupling (qua DI Container)
- ✅ Dễ test (mock container hoặc mock dependencies)
- ✅ Tuân thủ Clean Architecture

---

## 🎯 KẾT LUẬN

### Spring Boot (Java):

```
Controller → Application Service INTERFACE → Application Service IMPL → Domain Repository INTERFACE
```

- ✅ Có interface cho Application Service
- ✅ Lý do: AOP, Spring convention, Mockito

### TypeScript/Node.js:

```
Controller → DI Container → Application Service (concrete class) → Domain Repository INTERFACE
```

- ✅ KHÔNG có interface cho Application Service
- ✅ Lý do: Use case cụ thể, TypeScript không cần, Clean Architecture thuần túy

---

## 📋 CHECKLIST - Project TypeScript của bạn NÊN:

### ✅ CÓ Interface cho:

- [x] Domain Repository (`StreamDomainRepository`)
- [x] Domain Service nếu cần Infrastructure (`StreamProcessManager`)
- [ ] External API clients (nếu có nhiều provider)

### ❌ KHÔNG CẦN Interface cho:

- [x] Application Service (`CreateStreamAppService`)
- [x] Domain Entity (`Stream`)
- [x] Value Object (`StreamId`)
- [x] Controller (`StreamController`)

### ✅ Loose Coupling đạt được qua:

- [x] DI Container (thay vì Spring IoC)
- [x] Domain Interface (Repository, Service)
- [x] Inject dependencies, không khởi tạo trực tiếp

---

## 🚀 Áp dụng vào Project của bạn

### ĐÃ ĐÚNG (hiện tại):

```typescript
// ✅ Application Service = Concrete Class
export class CreateStreamAppService {
  constructor(
    private readonly streamDomainRepository: StreamDomainRepository // ← Interface
  ) {}
}

// ✅ Domain Repository = Interface
export interface StreamDomainRepository {
  findById(id: StreamId): Promise<Stream | null>
  save(stream: Stream): Promise<void>
}

// ✅ Infrastructure = Implementation
export class InMemoryStreamInfraRepository implements StreamDomainRepository {
  // Implementation
}

// ✅ Controller gọi qua DI Container
const container = DependencyContainer.getInstance()
await container.createStreamService.execute(params)
```

### ❌ KHÔNG NÊN (bắt chước Spring):

```typescript
// ❌ Không cần interface cho Application Service
export interface ICreateStreamAppService {
  execute(params: CreateStreamCommand): Promise<void>
}

export class CreateStreamAppService implements ICreateStreamAppService {
  // ...
}
```

---

## 📚 TÓM LẠI

| Layer                   | Spring Boot             | TypeScript/Node.js         |
| ----------------------- | ----------------------- | -------------------------- |
| **Presentation**        | @RestController         | Express Router             |
| **Application Service** | Interface + Impl        | Concrete Class             |
| **Domain Repository**   | Interface (Spring Data) | Interface (custom)         |
| **Infrastructure**      | JPA Implementation      | Manual Implementation      |
| **DI Container**        | Spring IoC (@Autowired) | Custom Singleton Container |

**→ Project TypeScript của bạn ĐANG ĐÚNG! Không cần thêm interface cho Application Service.** ✅

---

## 💡 Lời khuyên cuối cùng:

### Trong TypeScript/Node.js:

- ✅ **Dùng interface**: Domain Repository, Domain Service (nếu cần Infrastructure)
- ❌ **KHÔNG dùng interface**: Application Service, Entity, Value Object, Controller

### Lý do:

- Application Service = Use case cụ thể, không cần abstract
- Loose Coupling đạt được qua DI Container, không cần thêm interface layer
- Keep It Simple, Stupid (KISS principle)

**Code của bạn hiện tại đã ĐÚNG theo Clean Architecture cho TypeScript!** 🎉
