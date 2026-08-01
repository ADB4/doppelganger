package com.example.person.config;

import com.example.person.service.PersonDataLoader;
import com.example.person.service.QueryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
public class CsvDataLoader implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CsvDataLoader.class);

    private final JdbcTemplate jdbc;
    private final PersonDataLoader personDataLoader;
    private final QueryService queryService;

    public CsvDataLoader(JdbcTemplate jdbc, PersonDataLoader personDataLoader, QueryService queryService) {
        this.jdbc = jdbc;
        this.personDataLoader = personDataLoader;
        this.queryService = queryService;
    }

    @Override
    public void run(String... args) {
        Boolean tableExists = jdbc.queryForObject(
                "SELECT to_regclass('public.person') IS NOT NULL", Boolean.class);
        if (tableExists == null || !tableExists) {
            // Dropped in the query playground and the app restarted before Reset Database —
            // rebuild so the app always boots.
            log.warn("Person table is missing — rebuilding schema and reloading data");
            queryService.reset();
            return;
        }

        Long count = jdbc.queryForObject("SELECT COUNT(*) FROM person", Long.class);
        if (count != null && count > 0) {
            log.info("Person table already has {} rows, skipping CSV load", count);
            return;
        }

        personDataLoader.loadFromCsv();
    }
}
