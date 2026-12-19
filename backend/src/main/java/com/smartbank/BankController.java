package com.smartbank;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestTemplate;
import org.springframework.beans.factory.annotation.Value;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins="http://localhost:5173")
public class BankController {
 private final TransactionRepository transactions;
 private final BudgetRepository budgets;
 private final RestTemplate rest = new RestTemplate();
 @Value("${ml.service.url}") private String mlUrl;
 public BankController(TransactionRepository t, BudgetRepository b){transactions=t;budgets=b;}

 @GetMapping("/transactions") public List<Transaction> allTransactions(){return transactions.findAll();}
 @PostMapping("/transactions") public Transaction addTransaction(@RequestBody Transaction t){
  if(t.getDescription()==null || t.getAmount()==null || t.getAmount().compareTo(BigDecimal.ZERO)<=0 ||
     t.getType()==null || t.getCategory()==null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Valid description, positive amount, type and category are required");
  if(t.getTransactionDate()==null)t.setTransactionDate(LocalDate.now());
  if(!List.of("INCOME","EXPENSE").contains(t.getType().toUpperCase())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Type must be INCOME or EXPENSE");
  t.setType(t.getType().toUpperCase());
  try {
   Map result=rest.postForObject(mlUrl+"/score", Map.of("amount",t.getAmount(),"category",t.getCategory(),"merchant",t.getMerchant()==null?"Unknown":t.getMerchant()), Map.class);
   if(result!=null){t.setFraudScore(((Number)result.get("risk_score")).doubleValue());t.setFraudFlag(Boolean.TRUE.equals(result.get("flagged")));}
  } catch(Exception ignored) { t.setFraudScore(0.0); t.setFraudFlag(false); }
  return transactions.save(t);
 }
 @DeleteMapping("/transactions/{id}") public void deleteTransaction(@PathVariable Long id){transactions.deleteById(id);}
 @GetMapping("/budgets") public List<Budget> allBudgets(){return budgets.findAll();}
 @PostMapping("/budgets") public Budget addBudget(@RequestBody Budget b){
  if(b.getCategory()==null || b.getMonthlyLimit()==null || b.getMonthlyLimit().compareTo(BigDecimal.ZERO)<=0 ||
     b.getMonthValue()==null || b.getYearValue()==null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Complete budget details are required");
  return budgets.save(b);
 }
 @GetMapping("/dashboard") public Map<String,Object> dashboard(){
  List<Transaction> all=transactions.findAll();
  BigDecimal income=BigDecimal.ZERO, expense=BigDecimal.ZERO;
  Map<String,BigDecimal> categoryTotals=new TreeMap<>();
  List<Transaction> alerts=new ArrayList<>();
  for(Transaction t:all){
   if("INCOME".equals(t.getType())) income=income.add(t.getAmount());
   else {expense=expense.add(t.getAmount());categoryTotals.merge(t.getCategory(),t.getAmount(),BigDecimal::add);}
   if(Boolean.TRUE.equals(t.getFraudFlag())) alerts.add(t);
  }
  Map<String,Object> out=new HashMap<>();
  out.put("income",income);out.put("expense",expense);out.put("balance",income.subtract(expense));
  out.put("categoryTotals",categoryTotals);out.put("fraudAlerts",alerts);out.put("transactionCount",all.size());
  return out;
 }
}
