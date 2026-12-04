package io.github.jhipster.sample.web.rest;

import static io.github.jhipster.sample.domain.BankAccountAsserts.*;
import static io.github.jhipster.sample.test.util.TestUtil.convertObjectToPartialUpdateBody;
import static io.github.jhipster.sample.test.util.TestUtil.createUpdateProxyForBean;
import static io.github.jhipster.sample.test.util.TestUtil.sameNumber;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import io.github.jhipster.sample.IntegrationTest;
import io.github.jhipster.sample.domain.BankAccount;
import io.github.jhipster.sample.domain.User;
import io.github.jhipster.sample.domain.enumeration.BankAccountType;
import io.github.jhipster.sample.repository.BankAccountRepository;
import io.github.jhipster.sample.repository.UserRepository;
import io.github.jhipster.sample.service.dto.BankAccountDTO;
import io.github.jhipster.sample.service.mapper.BankAccountMapper;
import io.github.jhipster.sample.test.util.TestUtil;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Base64;
import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Stream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * Integration tests for the {@link BankAccountResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class BankAccountResourceIT {

    private static final String DEFAULT_NAME = "everlasting pulse";
    private static final String UPDATED_NAME = "flash forenenst";

    private static final Integer DEFAULT_BANK_NUMBER = 21244;
    private static final Integer UPDATED_BANK_NUMBER = 31137;
    private static final Integer SMALLER_BANK_NUMBER = 8586;

    private static final Long DEFAULT_AGENCY_NUMBER = 8577L;
    private static final Long UPDATED_AGENCY_NUMBER = 13273L;
    private static final Long SMALLER_AGENCY_NUMBER = 2833L;

    private static final Float DEFAULT_LAST_OPERATION_DURATION = 24890.01F;
    private static final Float UPDATED_LAST_OPERATION_DURATION = 26305.88F;
    private static final Float SMALLER_LAST_OPERATION_DURATION = 22496.24F;

    private static final Double DEFAULT_MEAN_OPERATION_DURATION = 14160.49D;
    private static final Double UPDATED_MEAN_OPERATION_DURATION = 31833.44D;
    private static final Double SMALLER_MEAN_OPERATION_DURATION = 1933.2D;

    private static final BigDecimal DEFAULT_BALANCE = new BigDecimal("18724.12");
    private static final BigDecimal UPDATED_BALANCE = new BigDecimal("21051.35");
    private static final BigDecimal SMALLER_BALANCE = new BigDecimal("7724.08");

    private static final LocalDate DEFAULT_OPENING_DAY = LocalDate.parse("2015-08-04");
    private static final LocalDate UPDATED_OPENING_DAY = LocalDate.parse("2015-08-05");
    private static final LocalDate SMALLER_OPENING_DAY = LocalDate.parse("2015-08-03");

    private static final Instant DEFAULT_LAST_OPERATION_DATE = Instant.parse("2015-08-04T20:57:00.000Z");
    private static final Instant UPDATED_LAST_OPERATION_DATE = Instant.parse("2015-08-05T10:50:00.000Z");

    private static final Boolean DEFAULT_ACTIVE = false;
    private static final Boolean UPDATED_ACTIVE = true;

    private static final BankAccountType DEFAULT_ACCOUNT_TYPE = BankAccountType.LOAN;
    private static final BankAccountType UPDATED_ACCOUNT_TYPE = BankAccountType.SAVINGS;

    private static final byte[] DEFAULT_ATTACHMENT = TestUtil.createByteArray(1, "0");
    private static final byte[] UPDATED_ATTACHMENT = TestUtil.createByteArray(1, "1");

    private static final String DEFAULT_ATTACHMENT_CONTENT_TYPE = "image/jpg";
    private static final String UPDATED_ATTACHMENT_CONTENT_TYPE = "image/png";

    private static final String DEFAULT_DESCRIPTION = "AAAAAAAAAA";
    private static final String UPDATED_DESCRIPTION = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/bank-accounts";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);

    @Autowired
    private ObjectMapper om;

    @Autowired
    private BankAccountRepository bankAccountRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BankAccountMapper bankAccountMapper;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restBankAccountMockMvc;

    private BankAccount bankAccount;

    private BankAccount insertedBankAccount;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static BankAccount createEntity() {
        return new BankAccount()
            .name(DEFAULT_NAME)
            .bankNumber(DEFAULT_BANK_NUMBER)
            .agencyNumber(DEFAULT_AGENCY_NUMBER)
            .lastOperationDuration(DEFAULT_LAST_OPERATION_DURATION)
            .meanOperationDuration(DEFAULT_MEAN_OPERATION_DURATION)
            .balance(DEFAULT_BALANCE)
            .openingDay(DEFAULT_OPENING_DAY)
            .lastOperationDate(DEFAULT_LAST_OPERATION_DATE)
            .active(DEFAULT_ACTIVE)
            .accountType(DEFAULT_ACCOUNT_TYPE)
            .attachment(DEFAULT_ATTACHMENT)
            .attachmentContentType(DEFAULT_ATTACHMENT_CONTENT_TYPE)
            .description(DEFAULT_DESCRIPTION);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static BankAccount createUpdatedEntity() {
        return new BankAccount()
            .name(UPDATED_NAME)
            .bankNumber(UPDATED_BANK_NUMBER)
            .agencyNumber(UPDATED_AGENCY_NUMBER)
            .lastOperationDuration(UPDATED_LAST_OPERATION_DURATION)
            .meanOperationDuration(UPDATED_MEAN_OPERATION_DURATION)
            .balance(UPDATED_BALANCE)
            .openingDay(UPDATED_OPENING_DAY)
            .lastOperationDate(UPDATED_LAST_OPERATION_DATE)
            .active(UPDATED_ACTIVE)
            .accountType(UPDATED_ACCOUNT_TYPE)
            .attachment(UPDATED_ATTACHMENT)
            .attachmentContentType(UPDATED_ATTACHMENT_CONTENT_TYPE)
            .description(UPDATED_DESCRIPTION);
    }

    @BeforeEach
    void initTest() {
        bankAccount = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedBankAccount != null) {
            bankAccountRepository.delete(insertedBankAccount);
            insertedBankAccount = null;
        }
    }

    @Test
    @Transactional
    void createBankAccount() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);
        var returnedBankAccountDTO = om.readValue(
            restBankAccountMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(bankAccountDTO)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            BankAccountDTO.class
        );

        // Validate the BankAccount in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        var returnedBankAccount = bankAccountMapper.toEntity(returnedBankAccountDTO);
        assertBankAccountUpdatableFieldsEquals(returnedBankAccount, getPersistedBankAccount(returnedBankAccount));

        insertedBankAccount = returnedBankAccount;
    }

    @Test
    @Transactional
    void createBankAccountWithExistingId() throws Exception {
        // Create the BankAccount with an existing ID
        bankAccount.setId(1L);
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restBankAccountMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(bankAccountDTO)))
            .andExpect(status().isBadRequest());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void patchBankAccountWithOutOfRangeId() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // An id out of the range of its type is not the id of the url, even if it wraps around to it
        var patchJson = om.createObjectNode();
        patchJson.put("id", java.math.BigInteger.valueOf(insertedBankAccount.getId()).add(java.math.BigInteger.ONE.shiftLeft(64)));

        restBankAccountMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, insertedBankAccount.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(patchJson))
            )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value("error.idinvalid"));

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void checkNameIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        bankAccount.setName(null);

        // Create the BankAccount, which fails.
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        restBankAccountMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(bankAccountDTO)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkBalanceIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        bankAccount.setBalance(null);

        // Create the BankAccount, which fails.
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        restBankAccountMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(bankAccountDTO)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @ParameterizedTest
    @ValueSource(strings = { "name", "balance" })
    @Transactional
    void checkFieldIsRequiredOnPatch(String fieldName) throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        // Patch the field to null, which fails.
        ObjectNode bankAccountDTOPatch = om.valueToTree(bankAccountMapper.toDto(bankAccount));
        bankAccountDTOPatch.putNull(fieldName);

        restBankAccountMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, bankAccount.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(bankAccountDTOPatch))
            )
            .andExpect(status().isBadRequest());
    }

    @Test
    @Transactional
    void getAllBankAccounts() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        // Get all the bankAccountList
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(bankAccount.getId().intValue())))
            .andExpect(jsonPath("$.[*].name").value(hasItem(DEFAULT_NAME)))
            .andExpect(jsonPath("$.[*].bankNumber").value(hasItem(DEFAULT_BANK_NUMBER)))
            .andExpect(jsonPath("$.[*].agencyNumber").value(hasItem(sameNumber(BigDecimal.valueOf(DEFAULT_AGENCY_NUMBER)))))
            .andExpect(jsonPath("$.[*].lastOperationDuration").value(hasItem(Double.valueOf(DEFAULT_LAST_OPERATION_DURATION.toString()))))
            .andExpect(
                jsonPath("$.[*].meanOperationDuration").value(hasItem(sameNumber(BigDecimal.valueOf(DEFAULT_MEAN_OPERATION_DURATION))))
            )
            .andExpect(jsonPath("$.[*].balance").value(hasItem(sameNumber(DEFAULT_BALANCE))))
            .andExpect(jsonPath("$.[*].openingDay").value(hasItem(DEFAULT_OPENING_DAY.toString())))
            .andExpect(jsonPath("$.[*].lastOperationDate").value(hasItem(DEFAULT_LAST_OPERATION_DATE.toString())))
            .andExpect(jsonPath("$.[*].active").value(hasItem(DEFAULT_ACTIVE)))
            .andExpect(jsonPath("$.[*].accountType").value(hasItem(DEFAULT_ACCOUNT_TYPE.toString())))
            .andExpect(jsonPath("$.[*].attachment").value(hasItem(Base64.getEncoder().encodeToString(DEFAULT_ATTACHMENT))))
            .andExpect(jsonPath("$.[*].attachmentContentType").value(hasItem(DEFAULT_ATTACHMENT_CONTENT_TYPE)))
            .andExpect(jsonPath("$.[*].description").value(hasItem(DEFAULT_DESCRIPTION)));
    }

    @Test
    @Transactional
    void getAllBankAccountsWithoutEagerRelationships() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        // Get all the bankAccountList without loading the relationships
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL + "?eagerload=false&sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.[*].id").value(hasItem(bankAccount.getId().intValue())));
    }

    @Test
    @Transactional
    void getBankAccount() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        // Get the bankAccount
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL_ID, bankAccount.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(bankAccount.getId().intValue()))
            .andExpect(jsonPath("$.name").value(DEFAULT_NAME))
            .andExpect(jsonPath("$.bankNumber").value(DEFAULT_BANK_NUMBER))
            .andExpect(jsonPath("$.agencyNumber").value(sameNumber(BigDecimal.valueOf(DEFAULT_AGENCY_NUMBER))))
            .andExpect(jsonPath("$.lastOperationDuration").value(Double.valueOf(DEFAULT_LAST_OPERATION_DURATION.toString())))
            .andExpect(jsonPath("$.meanOperationDuration").value(sameNumber(BigDecimal.valueOf(DEFAULT_MEAN_OPERATION_DURATION))))
            .andExpect(jsonPath("$.balance").value(sameNumber(DEFAULT_BALANCE)))
            .andExpect(jsonPath("$.openingDay").value(DEFAULT_OPENING_DAY.toString()))
            .andExpect(jsonPath("$.lastOperationDate").value(DEFAULT_LAST_OPERATION_DATE.toString()))
            .andExpect(jsonPath("$.active").value(DEFAULT_ACTIVE))
            .andExpect(jsonPath("$.accountType").value(DEFAULT_ACCOUNT_TYPE.toString()))
            .andExpect(jsonPath("$.attachment").value(Base64.getEncoder().encodeToString(DEFAULT_ATTACHMENT)))
            .andExpect(jsonPath("$.attachmentContentType").value(DEFAULT_ATTACHMENT_CONTENT_TYPE))
            .andExpect(jsonPath("$.description").value(DEFAULT_DESCRIPTION));
    }

    @Test
    @Transactional
    void getBankAccountsByIdFiltering() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        Long id = bankAccount.getId();

        defaultBankAccountShouldBeFound("id.equals", id);
        defaultBankAccountShouldNotBeFound("id.notEquals", id);

        defaultBankAccountShouldBeFound("id.greaterThanOrEqual", id);
        defaultBankAccountShouldNotBeFound("id.greaterThan", id);

        defaultBankAccountShouldBeFound("id.lessThanOrEqual", id);
        defaultBankAccountShouldNotBeFound("id.lessThan", id);
    }

    /**
     * The filters of the fields: each one with the values that find the default entity, and the ones that do not.
     */
    static Stream<Arguments> fieldFilters() {
        return Stream.<Arguments>builder()
            .add(Arguments.of("name.equals", values(DEFAULT_NAME), values(UPDATED_NAME)))
            .add(Arguments.of("name.in", values(DEFAULT_NAME, UPDATED_NAME), values(UPDATED_NAME)))
            .add(Arguments.of("name.specified", values(true), values(false)))
            // A longer text than the value is never contained in it.
            .add(Arguments.of("name.contains", values(DEFAULT_NAME), values(DEFAULT_NAME + "x")))
            .add(Arguments.of("name.doesNotContain", values(DEFAULT_NAME + "x"), values(DEFAULT_NAME)))
            .add(Arguments.of("bankNumber.equals", values(DEFAULT_BANK_NUMBER), values(UPDATED_BANK_NUMBER)))
            .add(Arguments.of("bankNumber.in", values(DEFAULT_BANK_NUMBER, UPDATED_BANK_NUMBER), values(UPDATED_BANK_NUMBER)))
            .add(Arguments.of("bankNumber.specified", values(true), values(false)))
            .add(Arguments.of("bankNumber.greaterThanOrEqual", values(DEFAULT_BANK_NUMBER), values(UPDATED_BANK_NUMBER)))
            .add(Arguments.of("bankNumber.lessThanOrEqual", values(DEFAULT_BANK_NUMBER), values(SMALLER_BANK_NUMBER)))
            .add(Arguments.of("bankNumber.lessThan", values(UPDATED_BANK_NUMBER), values(DEFAULT_BANK_NUMBER)))
            .add(Arguments.of("bankNumber.greaterThan", values(SMALLER_BANK_NUMBER), values(DEFAULT_BANK_NUMBER)))
            .add(Arguments.of("agencyNumber.equals", values(DEFAULT_AGENCY_NUMBER), values(UPDATED_AGENCY_NUMBER)))
            .add(Arguments.of("agencyNumber.in", values(DEFAULT_AGENCY_NUMBER, UPDATED_AGENCY_NUMBER), values(UPDATED_AGENCY_NUMBER)))
            .add(Arguments.of("agencyNumber.specified", values(true), values(false)))
            .add(Arguments.of("agencyNumber.greaterThanOrEqual", values(DEFAULT_AGENCY_NUMBER), values(UPDATED_AGENCY_NUMBER)))
            .add(Arguments.of("agencyNumber.lessThanOrEqual", values(DEFAULT_AGENCY_NUMBER), values(SMALLER_AGENCY_NUMBER)))
            .add(Arguments.of("agencyNumber.lessThan", values(UPDATED_AGENCY_NUMBER), values(DEFAULT_AGENCY_NUMBER)))
            .add(Arguments.of("agencyNumber.greaterThan", values(SMALLER_AGENCY_NUMBER), values(DEFAULT_AGENCY_NUMBER)))
            .add(
                Arguments.of(
                    "lastOperationDuration.equals",
                    values(DEFAULT_LAST_OPERATION_DURATION),
                    values(UPDATED_LAST_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "lastOperationDuration.in",
                    values(DEFAULT_LAST_OPERATION_DURATION, UPDATED_LAST_OPERATION_DURATION),
                    values(UPDATED_LAST_OPERATION_DURATION)
                )
            )
            .add(Arguments.of("lastOperationDuration.specified", values(true), values(false)))
            .add(
                Arguments.of(
                    "lastOperationDuration.greaterThanOrEqual",
                    values(DEFAULT_LAST_OPERATION_DURATION),
                    values(UPDATED_LAST_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "lastOperationDuration.lessThanOrEqual",
                    values(DEFAULT_LAST_OPERATION_DURATION),
                    values(SMALLER_LAST_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "lastOperationDuration.lessThan",
                    values(UPDATED_LAST_OPERATION_DURATION),
                    values(DEFAULT_LAST_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "lastOperationDuration.greaterThan",
                    values(SMALLER_LAST_OPERATION_DURATION),
                    values(DEFAULT_LAST_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "meanOperationDuration.equals",
                    values(DEFAULT_MEAN_OPERATION_DURATION),
                    values(UPDATED_MEAN_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "meanOperationDuration.in",
                    values(DEFAULT_MEAN_OPERATION_DURATION, UPDATED_MEAN_OPERATION_DURATION),
                    values(UPDATED_MEAN_OPERATION_DURATION)
                )
            )
            .add(Arguments.of("meanOperationDuration.specified", values(true), values(false)))
            .add(
                Arguments.of(
                    "meanOperationDuration.greaterThanOrEqual",
                    values(DEFAULT_MEAN_OPERATION_DURATION),
                    values(UPDATED_MEAN_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "meanOperationDuration.lessThanOrEqual",
                    values(DEFAULT_MEAN_OPERATION_DURATION),
                    values(SMALLER_MEAN_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "meanOperationDuration.lessThan",
                    values(UPDATED_MEAN_OPERATION_DURATION),
                    values(DEFAULT_MEAN_OPERATION_DURATION)
                )
            )
            .add(
                Arguments.of(
                    "meanOperationDuration.greaterThan",
                    values(SMALLER_MEAN_OPERATION_DURATION),
                    values(DEFAULT_MEAN_OPERATION_DURATION)
                )
            )
            .add(Arguments.of("balance.equals", values(DEFAULT_BALANCE), values(UPDATED_BALANCE)))
            .add(Arguments.of("balance.in", values(DEFAULT_BALANCE, UPDATED_BALANCE), values(UPDATED_BALANCE)))
            .add(Arguments.of("balance.specified", values(true), values(false)))
            .add(Arguments.of("balance.greaterThanOrEqual", values(DEFAULT_BALANCE), values(UPDATED_BALANCE)))
            .add(Arguments.of("balance.lessThanOrEqual", values(DEFAULT_BALANCE), values(SMALLER_BALANCE)))
            .add(Arguments.of("balance.lessThan", values(UPDATED_BALANCE), values(DEFAULT_BALANCE)))
            .add(Arguments.of("balance.greaterThan", values(SMALLER_BALANCE), values(DEFAULT_BALANCE)))
            .add(Arguments.of("openingDay.equals", values(DEFAULT_OPENING_DAY), values(UPDATED_OPENING_DAY)))
            .add(Arguments.of("openingDay.in", values(DEFAULT_OPENING_DAY, UPDATED_OPENING_DAY), values(UPDATED_OPENING_DAY)))
            .add(Arguments.of("openingDay.specified", values(true), values(false)))
            .add(Arguments.of("openingDay.greaterThanOrEqual", values(DEFAULT_OPENING_DAY), values(UPDATED_OPENING_DAY)))
            .add(Arguments.of("openingDay.lessThanOrEqual", values(DEFAULT_OPENING_DAY), values(SMALLER_OPENING_DAY)))
            .add(Arguments.of("openingDay.lessThan", values(UPDATED_OPENING_DAY), values(DEFAULT_OPENING_DAY)))
            .add(Arguments.of("openingDay.greaterThan", values(SMALLER_OPENING_DAY), values(DEFAULT_OPENING_DAY)))
            .add(Arguments.of("lastOperationDate.equals", values(DEFAULT_LAST_OPERATION_DATE), values(UPDATED_LAST_OPERATION_DATE)))
            .add(
                Arguments.of(
                    "lastOperationDate.in",
                    values(DEFAULT_LAST_OPERATION_DATE, UPDATED_LAST_OPERATION_DATE),
                    values(UPDATED_LAST_OPERATION_DATE)
                )
            )
            .add(Arguments.of("lastOperationDate.specified", values(true), values(false)))
            .add(Arguments.of("active.equals", values(DEFAULT_ACTIVE), values(UPDATED_ACTIVE)))
            .add(Arguments.of("active.in", values(DEFAULT_ACTIVE, UPDATED_ACTIVE), values(UPDATED_ACTIVE)))
            .add(Arguments.of("active.specified", values(true), values(false)))
            .add(Arguments.of("accountType.equals", values(DEFAULT_ACCOUNT_TYPE), values(UPDATED_ACCOUNT_TYPE)))
            .add(Arguments.of("accountType.in", values(DEFAULT_ACCOUNT_TYPE, UPDATED_ACCOUNT_TYPE), values(UPDATED_ACCOUNT_TYPE)))
            .add(Arguments.of("accountType.specified", values(true), values(false)))
            .build();
    }

    private static Object[] values(Object... values) {
        return values;
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("fieldFilters")
    @Transactional
    void getAllBankAccountsByFieldFilter(String filter, Object[] shouldBeFound, Object[] shouldNotBeFound) throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        defaultBankAccountShouldBeFound(filter, shouldBeFound);
        defaultBankAccountShouldNotBeFound(filter, shouldNotBeFound);
    }

    @Test
    @Transactional
    void getAllBankAccountsByUserIsEqualToSomething() throws Exception {
        User user;
        if (TestUtil.findAll(em, User.class).isEmpty()) {
            bankAccountRepository.saveAndFlush(bankAccount);
            user = UserResourceIT.createEntity();
        } else {
            user = TestUtil.findAll(em, User.class).getFirst();
        }
        em.persist(user);
        em.flush();
        bankAccount.setUser(user);
        bankAccountRepository.saveAndFlush(bankAccount);
        Long userId = user.getId();
        // Get all the bankAccountList where user equals to userId
        defaultBankAccountShouldBeFound("userId.equals", userId);

        // Get all the bankAccountList where user equals to (userId + 1)
        defaultBankAccountShouldNotBeFound("userId.equals", userId + 1);
    }

    /**
     * Executes the search, and checks that the default entity is returned.
     */
    private void defaultBankAccountShouldBeFound(String filter, Object... values) throws Exception {
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc").param(filter, filterValues(values)))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(bankAccount.getId().intValue())))
            .andExpect(jsonPath("$.[*].name").value(hasItem(DEFAULT_NAME)))
            .andExpect(jsonPath("$.[*].bankNumber").value(hasItem(DEFAULT_BANK_NUMBER)))
            .andExpect(jsonPath("$.[*].agencyNumber").value(hasItem(sameNumber(BigDecimal.valueOf(DEFAULT_AGENCY_NUMBER)))))
            .andExpect(jsonPath("$.[*].lastOperationDuration").value(hasItem(Double.valueOf(DEFAULT_LAST_OPERATION_DURATION.toString()))))
            .andExpect(
                jsonPath("$.[*].meanOperationDuration").value(hasItem(sameNumber(BigDecimal.valueOf(DEFAULT_MEAN_OPERATION_DURATION))))
            )
            .andExpect(jsonPath("$.[*].balance").value(hasItem(sameNumber(DEFAULT_BALANCE))))
            .andExpect(jsonPath("$.[*].openingDay").value(hasItem(DEFAULT_OPENING_DAY.toString())))
            .andExpect(jsonPath("$.[*].lastOperationDate").value(hasItem(DEFAULT_LAST_OPERATION_DATE.toString())))
            .andExpect(jsonPath("$.[*].active").value(hasItem(DEFAULT_ACTIVE)))
            .andExpect(jsonPath("$.[*].accountType").value(hasItem(DEFAULT_ACCOUNT_TYPE.toString())))
            .andExpect(jsonPath("$.[*].attachment").value(hasItem(Base64.getEncoder().encodeToString(DEFAULT_ATTACHMENT))))
            .andExpect(jsonPath("$.[*].attachmentContentType").value(hasItem(DEFAULT_ATTACHMENT_CONTENT_TYPE)))
            .andExpect(jsonPath("$.[*].description").value(hasItem(DEFAULT_DESCRIPTION)));

        // Check, that the count call also returns 1
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL + "/count?sort=id,desc").param(filter, filterValues(values)))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(content().string("1"));
    }

    /**
     * Executes the search, and checks that the default entity is not returned.
     */
    private void defaultBankAccountShouldNotBeFound(String filter, Object... values) throws Exception {
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc").param(filter, filterValues(values)))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$").isArray())
            .andExpect(jsonPath("$").isEmpty());

        // Check, that the count call also returns 0
        restBankAccountMockMvc
            .perform(get(ENTITY_API_URL + "/count?sort=id,desc").param(filter, filterValues(values)))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(content().string("0"));
    }

    /**
     * The values of a filter as request parameters, a value of the "in" filter in a parameter of its own.
     */
    private static String[] filterValues(Object... values) {
        return Stream.of(values).map(String::valueOf).toArray(String[]::new);
    }

    @Test
    @Transactional
    void getNonExistingBankAccount() throws Exception {
        // Get the bankAccount
        restBankAccountMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingBankAccount() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the bankAccount
        BankAccount updatedBankAccount = bankAccountRepository.findById(bankAccount.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedBankAccount are not directly saved in db
        em.detach(updatedBankAccount);
        updatedBankAccount
            .name(UPDATED_NAME)
            .bankNumber(UPDATED_BANK_NUMBER)
            .agencyNumber(UPDATED_AGENCY_NUMBER)
            .lastOperationDuration(UPDATED_LAST_OPERATION_DURATION)
            .meanOperationDuration(UPDATED_MEAN_OPERATION_DURATION)
            .balance(UPDATED_BALANCE)
            .openingDay(UPDATED_OPENING_DAY)
            .lastOperationDate(UPDATED_LAST_OPERATION_DATE)
            .active(UPDATED_ACTIVE)
            .accountType(UPDATED_ACCOUNT_TYPE)
            .attachment(UPDATED_ATTACHMENT)
            .attachmentContentType(UPDATED_ATTACHMENT_CONTENT_TYPE)
            .description(UPDATED_DESCRIPTION);
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(updatedBankAccount);

        restBankAccountMockMvc
            .perform(
                put(ENTITY_API_URL_ID, bankAccountDTO.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(bankAccountDTO))
            )
            .andExpect(status().isOk());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedBankAccountToMatchAllProperties(updatedBankAccount);
    }

    @Test
    @Transactional
    void putNonExistingBankAccount() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        bankAccount.setId(longCount.incrementAndGet());

        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restBankAccountMockMvc
            .perform(
                put(ENTITY_API_URL_ID, bankAccountDTO.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(bankAccountDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchBankAccount() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        bankAccount.setId(longCount.incrementAndGet());

        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        // If URL ID doesn't match entity ID, it will throw BadRequestAlertException
        restBankAccountMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(bankAccountDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamBankAccount() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        bankAccount.setId(longCount.incrementAndGet());

        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        // If URL ID doesn't match entity ID, it will throw BadRequestAlertException
        restBankAccountMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(bankAccountDTO)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateBankAccountWithPatch() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the bankAccount using partial update
        BankAccount partialUpdatedBankAccount = new BankAccount();
        partialUpdatedBankAccount.setId(bankAccount.getId());

        partialUpdatedBankAccount
            .name(UPDATED_NAME)
            .lastOperationDuration(UPDATED_LAST_OPERATION_DURATION)
            .balance(UPDATED_BALANCE)
            .openingDay(UPDATED_OPENING_DAY)
            .lastOperationDate(UPDATED_LAST_OPERATION_DATE)
            .active(UPDATED_ACTIVE)
            .accountType(UPDATED_ACCOUNT_TYPE)
            .attachment(UPDATED_ATTACHMENT)
            .attachmentContentType(UPDATED_ATTACHMENT_CONTENT_TYPE);

        restBankAccountMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedBankAccount.getId())
                    .contentType("application/merge-patch+json")
                    .content(convertObjectToPartialUpdateBody(om, partialUpdatedBankAccount))
            )
            .andExpect(status().isOk());

        // Validate the BankAccount in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertBankAccountUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedBankAccount, bankAccount),
            getPersistedBankAccount(bankAccount)
        );
    }

    @Test
    @Transactional
    void fullUpdateBankAccountWithPatch() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the bankAccount using partial update
        BankAccount partialUpdatedBankAccount = new BankAccount();
        partialUpdatedBankAccount.setId(bankAccount.getId());

        partialUpdatedBankAccount
            .name(UPDATED_NAME)
            .bankNumber(UPDATED_BANK_NUMBER)
            .agencyNumber(UPDATED_AGENCY_NUMBER)
            .lastOperationDuration(UPDATED_LAST_OPERATION_DURATION)
            .meanOperationDuration(UPDATED_MEAN_OPERATION_DURATION)
            .balance(UPDATED_BALANCE)
            .openingDay(UPDATED_OPENING_DAY)
            .lastOperationDate(UPDATED_LAST_OPERATION_DATE)
            .active(UPDATED_ACTIVE)
            .accountType(UPDATED_ACCOUNT_TYPE)
            .attachment(UPDATED_ATTACHMENT)
            .attachmentContentType(UPDATED_ATTACHMENT_CONTENT_TYPE)
            .description(UPDATED_DESCRIPTION);

        restBankAccountMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedBankAccount.getId())
                    .contentType("application/merge-patch+json")
                    .content(convertObjectToPartialUpdateBody(om, partialUpdatedBankAccount))
            )
            .andExpect(status().isOk());

        // Validate the BankAccount in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertBankAccountUpdatableFieldsEquals(partialUpdatedBankAccount, getPersistedBankAccount(partialUpdatedBankAccount));
    }

    @Test
    @Transactional
    void patchNonExistingBankAccount() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        bankAccount.setId(longCount.incrementAndGet());

        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restBankAccountMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, bankAccountDTO.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(bankAccountDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchBankAccount() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        bankAccount.setId(longCount.incrementAndGet());

        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        // If URL ID doesn't match entity ID, it will throw BadRequestAlertException
        restBankAccountMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(bankAccountDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamBankAccount() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        bankAccount.setId(longCount.incrementAndGet());

        // Create the BankAccount
        BankAccountDTO bankAccountDTO = bankAccountMapper.toDto(bankAccount);

        // If URL ID doesn't match entity ID, it will throw BadRequestAlertException
        restBankAccountMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(bankAccountDTO)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the BankAccount in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteBankAccount() throws Exception {
        // Initialize the database
        insertedBankAccount = bankAccountRepository.saveAndFlush(bankAccount);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the bankAccount
        restBankAccountMockMvc
            .perform(delete(ENTITY_API_URL_ID, bankAccount.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return bankAccountRepository.count();
    }

    protected void assertIncrementedRepositoryCount(long countBefore) {
        assertThat(countBefore + 1).isEqualTo(getRepositoryCount());
    }

    protected void assertDecrementedRepositoryCount(long countBefore) {
        assertThat(countBefore - 1).isEqualTo(getRepositoryCount());
    }

    protected void assertSameRepositoryCount(long countBefore) {
        assertThat(countBefore).isEqualTo(getRepositoryCount());
    }

    protected BankAccount getPersistedBankAccount(BankAccount bankAccount) {
        return bankAccountRepository.findById(bankAccount.getId()).orElseThrow();
    }

    protected void assertPersistedBankAccountToMatchAllProperties(BankAccount expectedBankAccount) {
        assertBankAccountAllPropertiesEquals(expectedBankAccount, getPersistedBankAccount(expectedBankAccount));
    }

    protected void assertPersistedBankAccountToMatchUpdatableProperties(BankAccount expectedBankAccount) {
        assertBankAccountAllUpdatablePropertiesEquals(expectedBankAccount, getPersistedBankAccount(expectedBankAccount));
    }
}
