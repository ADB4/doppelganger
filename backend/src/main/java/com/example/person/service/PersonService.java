package com.example.person.service;

import com.example.person.dto.PersonDto;
import com.example.person.dto.PersonSearchRequest;
import com.example.person.dto.PersonSearchResult;
import com.example.person.entity.Person;
import com.example.person.repository.PersonRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@Service
@Transactional(readOnly = true)
public class PersonService {

    private final PersonRepository repository;

    public PersonService(PersonRepository repository) {
        this.repository = repository;
    }

    public Page<PersonDto> findAll(Pageable pageable) {
        return repository.findAll(pageable).map(this::toDto);
    }

    public PersonDto findById(Long id) {
        return toDto(repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Person not found: " + id)));
    }

    @Transactional
    public PersonDto create(PersonDto dto) {
        Person person = fromDto(dto);
        return toDto(repository.save(person));
    }

    @Transactional
    public PersonDto update(Long id, PersonDto dto) {
        Person person = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Person not found: " + id));
        person.setFirstName(dto.firstName());
        person.setMiddleName(dto.middleName());
        person.setLastName(dto.lastName());
        person.setEmail(dto.email());
        person.setCountry(dto.country());
        person.setDateOfBirth(dto.dateOfBirth());
        person.setPhone(dto.phone());
        person.setBio(dto.bio());
        return toDto(repository.save(person));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NoSuchElementException("Person not found: " + id);
        }
        repository.deleteById(id);
    }

    public Map<String, Object> search(PersonSearchRequest req) {
        int page = req.effectivePage();
        int size = req.effectiveSize();
        int offset = page * size;

        if (req.q() != null && !req.q().isBlank()) {
            return fuzzySearch(req.q(), req.effectiveMinSimilarity(), size, offset, page);
        }

        if (req.bioQuery() != null && !req.bioQuery().isBlank()) {
            return bioSearch(req.bioQuery(), size, offset, page);
        }

        return advancedSearch(req, size, offset, page);
    }

    private Map<String, Object> fuzzySearch(String query, float threshold, int size, int offset, int page) {
        List<Object[]> rows = repository.fuzzySearch(query, threshold, size, offset);
        long total = repository.fuzzySearchCount(query, threshold);

        List<PersonSearchResult> results = rows.stream()
                .map(row -> {
                    Person p = mapNativeRowToPerson(row);
                    float sim = ((Number) row[row.length - 1]).floatValue();
                    return new PersonSearchResult(toDto(p), sim);
                })
                .toList();

        return pageResponse(results, total, page, size);
    }

    private Map<String, Object> bioSearch(String query, int size, int offset, int page) {
        List<Person> persons = repository.fullTextSearchBio(query, size, offset);
        long total = repository.fullTextSearchBioCount(query);

        List<PersonSearchResult> results = persons.stream()
                .map(p -> new PersonSearchResult(toDto(p), null))
                .toList();

        return pageResponse(results, total, page, size);
    }

    private Map<String, Object> advancedSearch(PersonSearchRequest req, int size, int offset, int page) {
        String phone = req.phone() != null ? req.phone().replaceAll("[^0-9]", "") : null;
        if (phone != null && phone.isEmpty()) phone = null;

        List<Person> persons = repository.advancedSearch(
                req.firstName(), req.lastName(), req.email(), req.country(),
                phone, req.dobFrom(), req.dobTo(), size, offset);
        long total = repository.advancedSearchCount(
                req.firstName(), req.lastName(), req.email(), req.country(),
                phone, req.dobFrom(), req.dobTo());

        List<PersonSearchResult> results = persons.stream()
                .map(p -> new PersonSearchResult(toDto(p), null))
                .toList();

        return pageResponse(results, total, page, size);
    }

    public Map<String, Object> stats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalCount", repository.totalCount());

        List<Object[]> countryCounts = repository.countByCountry();
        Map<String, Long> byCountry = new LinkedHashMap<>();
        for (Object[] row : countryCounts) {
            byCountry.put((String) row[0], ((Number) row[1]).longValue());
        }
        stats.put("byCountry", byCountry);
        return stats;
    }

    private Map<String, Object> pageResponse(List<PersonSearchResult> content, long total, int page, int size) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("content", content);
        result.put("totalElements", total);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        result.put("page", page);
        result.put("size", size);
        return result;
    }

    private Person mapNativeRowToPerson(Object[] row) {
        Person p = new Person();
        p.setId(((Number) row[0]).longValue());
        p.setFirstName((String) row[1]);
        p.setMiddleName((String) row[2]);
        p.setLastName((String) row[3]);
        p.setEmail((String) row[4]);
        p.setCountry((String) row[5]);
        if (row[6] != null) {
            p.setDateOfBirth((LocalDate) row[6]);
        }
        p.setPhone((String) row[7]);
        p.setBio((String) row[8]);
        return p;
    }

    private PersonDto toDto(Person p) {
        return new PersonDto(
                p.getId(),
                p.getFirstName(),
                p.getMiddleName(),
                p.getLastName(),
                p.getEmail(),
                p.getCountry(),
                p.getDateOfBirth(),
                p.getPhone(),
                p.getBio(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    private Person fromDto(PersonDto dto) {
        Person p = new Person();
        p.setFirstName(dto.firstName());
        p.setMiddleName(dto.middleName());
        p.setLastName(dto.lastName());
        p.setEmail(dto.email());
        p.setCountry(dto.country());
        p.setDateOfBirth(dto.dateOfBirth());
        p.setPhone(dto.phone());
        p.setBio(dto.bio());
        return p;
    }
}
