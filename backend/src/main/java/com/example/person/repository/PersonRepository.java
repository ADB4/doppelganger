package com.example.person.repository;

import com.example.person.entity.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface PersonRepository extends JpaRepository<Person, Long> {

    @Query(value = """
            SELECT p.*, similarity(p.search_token, immutable_unaccent(lower(:query))) AS sim
            FROM person p
            WHERE similarity(p.search_token, immutable_unaccent(lower(:query))) > :threshold
            ORDER BY sim DESC
            LIMIT :size OFFSET :offset
            """, nativeQuery = true)
    List<Object[]> fuzzySearch(@Param("query") String query,
                               @Param("threshold") float threshold,
                               @Param("size") int size,
                               @Param("offset") int offset);

    @Query(value = """
            SELECT COUNT(*) FROM person p
            WHERE similarity(p.search_token, immutable_unaccent(lower(:query))) > :threshold
            """, nativeQuery = true)
    long fuzzySearchCount(@Param("query") String query,
                          @Param("threshold") float threshold);

    @Query(value = """
            SELECT p.*
            FROM person p
            WHERE to_tsvector('english', COALESCE(p.bio, '')) @@ plainto_tsquery('english', :query)
            ORDER BY ts_rank(to_tsvector('english', COALESCE(p.bio, '')), plainto_tsquery('english', :query)) DESC
            LIMIT :size OFFSET :offset
            """, nativeQuery = true)
    List<Person> fullTextSearchBio(@Param("query") String query,
                                   @Param("size") int size,
                                   @Param("offset") int offset);

    @Query(value = """
            SELECT COUNT(*) FROM person p
            WHERE to_tsvector('english', COALESCE(p.bio, '')) @@ plainto_tsquery('english', :query)
            """, nativeQuery = true)
    long fullTextSearchBioCount(@Param("query") String query);

    @Query(value = """
            SELECT p.* FROM person p
            WHERE (:firstName IS NULL OR p.first_name ILIKE '%' || :firstName || '%')
              AND (:lastName IS NULL OR p.last_name ILIKE '%' || :lastName || '%')
              AND (:email IS NULL OR p.email ILIKE '%' || :email || '%')
              AND (:country IS NULL OR p.country = :country)
              AND (:phone IS NULL OR regexp_replace(p.phone, '[^0-9]', '', 'g') LIKE '%' || :phone || '%')
              AND (:dobFrom IS NULL OR p.date_of_birth >= :dobFrom)
              AND (:dobTo IS NULL OR p.date_of_birth <= :dobTo)
            ORDER BY p.id
            LIMIT :size OFFSET :offset
            """, nativeQuery = true)
    List<Person> advancedSearch(@Param("firstName") String firstName,
                                @Param("lastName") String lastName,
                                @Param("email") String email,
                                @Param("country") String country,
                                @Param("phone") String phone,
                                @Param("dobFrom") LocalDate dobFrom,
                                @Param("dobTo") LocalDate dobTo,
                                @Param("size") int size,
                                @Param("offset") int offset);

    @Query(value = """
            SELECT COUNT(*) FROM person p
            WHERE (:firstName IS NULL OR p.first_name ILIKE '%' || :firstName || '%')
              AND (:lastName IS NULL OR p.last_name ILIKE '%' || :lastName || '%')
              AND (:email IS NULL OR p.email ILIKE '%' || :email || '%')
              AND (:country IS NULL OR p.country = :country)
              AND (:phone IS NULL OR regexp_replace(p.phone, '[^0-9]', '', 'g') LIKE '%' || :phone || '%')
              AND (:dobFrom IS NULL OR p.date_of_birth >= :dobFrom)
              AND (:dobTo IS NULL OR p.date_of_birth <= :dobTo)
            """, nativeQuery = true)
    long advancedSearchCount(@Param("firstName") String firstName,
                              @Param("lastName") String lastName,
                              @Param("email") String email,
                              @Param("country") String country,
                              @Param("phone") String phone,
                              @Param("dobFrom") LocalDate dobFrom,
                              @Param("dobTo") LocalDate dobTo);

    @Query(value = "SELECT country, COUNT(*) AS cnt FROM person WHERE country IS NOT NULL GROUP BY country ORDER BY cnt DESC", nativeQuery = true)
    List<Object[]> countByCountry();

    @Query(value = "SELECT COUNT(*) FROM person", nativeQuery = true)
    long totalCount();
}
