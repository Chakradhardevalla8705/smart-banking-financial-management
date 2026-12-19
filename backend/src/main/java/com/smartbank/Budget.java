package com.smartbank;
import jakarta.persistence.*;
import java.math.BigDecimal;
@Entity
@Table(name="budgets", uniqueConstraints=@UniqueConstraint(columnNames={"category","monthValue","yearValue"}))
public class Budget {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String category; private BigDecimal monthlyLimit; private Integer monthValue; private Integer yearValue;
 public Long getId(){return id;} public String getCategory(){return category;} public void setCategory(String v){category=v;}
 public BigDecimal getMonthlyLimit(){return monthlyLimit;} public void setMonthlyLimit(BigDecimal v){monthlyLimit=v;}
 public Integer getMonthValue(){return monthValue;} public void setMonthValue(Integer v){monthValue=v;}
 public Integer getYearValue(){return yearValue;} public void setYearValue(Integer v){yearValue=v;}
}
