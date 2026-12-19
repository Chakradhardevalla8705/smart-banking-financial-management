package com.smartbank;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
@Entity
@Table(name="transactions")
public class Transaction {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String description;
 private BigDecimal amount;
 private String type;
 private String category;
 private LocalDate transactionDate;
 private String merchant;
 private Double fraudScore=0.0;
 private Boolean fraudFlag=false;
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public BigDecimal getAmount(){return amount;} public void setAmount(BigDecimal v){amount=v;}
 public String getType(){return type;} public void setType(String v){type=v;}
 public String getCategory(){return category;} public void setCategory(String v){category=v;}
 public LocalDate getTransactionDate(){return transactionDate;} public void setTransactionDate(LocalDate v){transactionDate=v;}
 public String getMerchant(){return merchant;} public void setMerchant(String v){merchant=v;}
 public Double getFraudScore(){return fraudScore;} public void setFraudScore(Double v){fraudScore=v;}
 public Boolean getFraudFlag(){return fraudFlag;} public void setFraudFlag(Boolean v){fraudFlag=v;}
}
