package com.example.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;
import org.hibernate.annotations.Formula;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "movies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer movie_id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Integer duration; // Thời lượng phim (phút)

    @Column(length = 255)
    private String poster_url;

    private LocalDate release_date;
    private String status;

    // Liên kết Nhiều-Nhiều với bảng genres
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "movie_genres",
            joinColumns = @JoinColumn(name = "movie_id"),
            inverseJoinColumns = @JoinColumn(name = "genre_id")
    )
    private List<Genre> genres;

    @Column(nullable = false)
    private Boolean isDeleted = false;

    @Formula("(SELECT COUNT(*) > 0 FROM showtimes s WHERE s.movie_id = movie_id AND s.show_date >= CURRENT_DATE)")
    @JsonProperty("hasActiveShowtimes")
    private Boolean hasActiveShowtimes;

    @OneToMany(mappedBy = "movie")
    @JsonIgnore
    private List<Showtime> showtimes;
}